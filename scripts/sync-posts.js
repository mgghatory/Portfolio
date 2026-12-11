const fs = require('fs')
const path = require('path')

// Function to calculate read time
function calculateReadTime(content) {
  const wordsPerMinute = 200
  const wordCount = content.split(/\s+/).length
  const minutes = Math.ceil(wordCount / wordsPerMinute)
  return `${minutes} min read`
}

// Function to parse markdown
function parseMarkdownFile(filePath) {
  const fileContent = fs.readFileSync(filePath, 'utf8')
  const frontmatterRegex = /^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/
  const match = fileContent.match(frontmatterRegex)

  if (!match) return null

  const frontmatterStr = match[1]
  const content = match[2]
  const frontmatter = {}

  frontmatterStr.split('\n').forEach(line => {
    const parts = line.split(':')
    if (parts.length < 2) return
    const key = parts[0].trim()
    let value = parts.slice(1).join(':').trim()

    if (value.startsWith('"') && value.endsWith('"')) {
      value = value.slice(1, -1)
    } else if (value.startsWith('[') && value.endsWith(']')) {
      value = value.slice(1, -1).split(',').map(v => v.trim().replace(/"/g, ''))
    }

    frontmatter[key] = value
  })

  return { frontmatter, content }
}

function syncPosts() {
  const contentDir = path.join(__dirname, '../content')
  const blogUtilsPath = path.join(__dirname, '../lib/blog-utils.ts')

  if (!fs.existsSync(contentDir)) {
    console.error('❌ Content directory not found!')
    return
  }

  const files = fs.readdirSync(contentDir).filter(f => f.endsWith('.md'))
  const posts = []

  console.log(`Found ${files.length} markdown files. Processing...`)

  files.forEach(file => {
    try {
      const filePath = path.join(contentDir, file)
      const parsed = parseMarkdownFile(filePath)

      if (!parsed) {
        console.warn(`⚠️ Skipping ${file}: Invalid frontmatter`)
        return
      }

      const { frontmatter, content } = parsed
      
      posts.push({
        id: frontmatter.id || Date.now().toString(), // Use existing ID or gen new one (Note: restarting sync might regen IDs if not in frontmatter, ideally ID should be in frontmatter)
        title: frontmatter.title || 'Untitled',
        excerpt: frontmatter.excerpt || '',
        content: content,
        author: frontmatter.author || 'Anonymous',
        publishedAt: frontmatter.publishedAt || new Date().toISOString().split('T')[0],
        readTime: calculateReadTime(content),
        tags: Array.isArray(frontmatter.tags) ? frontmatter.tags : [],
        image: frontmatter.image || '/images/placeholder.jpg',
        slug: frontmatter.slug || file.replace('.md', '')
      })
      
      console.log(`✅ Processed: ${frontmatter.title}`)
      
    } catch (e) {
      console.error(`❌ Error parsing ${file}:`, e.message)
    }
  })

  // Sort by date desc
  posts.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))

  // Read existing utils file to preserve imports and other functions
  let utilsContent = fs.readFileSync(blogUtilsPath, 'utf8')
  
  // Regex to replace the getAllBlogPosts return array
  // We look for "return [" and the closing "]"
  // This is a bit fragile with regex, but standard for this file structure
  const startMarker = 'return ['
  const endMarker = ']' // We need to find the matching closing bracket for the array
  
  // Construct the new array string
  const newArrayContent = posts.map(post => {
    // Escape backticks in content
    const escapedContent = post.content.replace(/`/g, '\\`').replace(/\$\{/g, '\\${')
    return `    {
      id: "${post.id}",
      title: "${post.title}",
      excerpt: "${post.excerpt}",
      content: \`${escapedContent}\`,
      author: "${post.author}",
      publishedAt: "${post.publishedAt}",
      readTime: "${post.readTime}",
      tags: ${JSON.stringify(post.tags)},
      image: "${post.image}",
      slug: "${post.slug}",
    }`
  }).join(',\n')

  // We will assume the file structure hasn't changed drastically and replace the whole function body or just the array
  // Safer approach: Replace the array content inside getAllBlogPosts
  
  const functionStart = utilsContent.indexOf('export function getAllBlogPosts(): BlogPost[] {')
  if (functionStart === -1) throw new Error('Could not find getAllBlogPosts function')
  
  const returnStart = utilsContent.indexOf('return [', functionStart)
  if (returnStart === -1) throw new Error('Could not find return statement')
  
  // Find the closing bracket of the return array. 
  // Simple counter approach
  let brackets = 0
  let arrayEndIndex = -1
  let inString = false
  
  for (let i = returnStart + 7; i < utilsContent.length; i++) {
    const char = utilsContent[i]
    
    if (inString) {
        if (char === inString && utilsContent[i-1] !== '\\') {
            inString = false
        }
        continue
    }

    if (char === '`' || char === '"' || char === "'") {
        inString = char
        continue
    }
    
    if (char === '[') brackets++
    if (char === ']') {
        brackets--
        if (brackets === 0) {
            arrayEndIndex = i + 1
            break
        }
    }
  }

  if (arrayEndIndex === -1) throw new Error('Could not find end of posts array')

  const newUtilsContent = utilsContent.slice(0, returnStart + 8) + '\n' + newArrayContent + '\n  ]\n' + utilsContent.slice(arrayEndIndex)

  fs.writeFileSync(blogUtilsPath, newUtilsContent)
  console.log(`\n🎉 Successfully synced ${posts.length} posts to lib/blog-utils.ts`)
}

syncPosts()
