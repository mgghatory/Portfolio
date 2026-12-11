#!/usr/bin/env node

const fs = require('fs')
const path = require('path')
const readline = require('readline')
const { execSync } = require('child_process')

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
})

// Helper to ask questions
function ask(question, defaultVal = '') {
  return new Promise((resolve) => {
    rl.question(`${question} ${defaultVal ? `(${defaultVal}) ` : ''}`, (answer) => {
      resolve(answer.trim() || defaultVal)
    })
  })
}

// Helper to generate slug
function generateSlug(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim('-')
}

async function main() {
  console.log('🚀  Create a New Blog Post\n')

  try {
    // 1. Get details
    const title = await ask('📝 Post Title:')
    if (!title) {
      console.error('❌ Title is required!')
      process.exit(1)
    }

    const defaultSlug = generateSlug(title)
    const slug = await ask('🔗 Slug:', defaultSlug)

    const excerpt = await ask('📄 Excerpt/Description:')
    const author = await ask('👤 Author:', 'Muhammad Gamal')
    const tagsInput = await ask('🏷️  Tags (comma separated):', 'Tech, Development')
    
    const tags = tagsInput.split(',').map(t => t.trim()).filter(Boolean)
    const publishedAt = new Date().toISOString().split('T')[0]

    // 2. Generate Frontmatter
    const frontmatter = [
      '---',
      `title: "${title}"`,
      `excerpt: "${excerpt}"`,
      `author: "${author}"`,
      `publishedAt: "${publishedAt}"`,
      `tags: ${JSON.stringify(tags)}`,
      `image: "/images/placeholder.jpg"`,
      `slug: "${slug}"`,
      '---',
      '',
      `# ${title}`,
      '',
      'Write your content here...'
    ].join('\n')

    // 3. Create File
    const filename = `${slug}.md`
    const contentDir = path.join(__dirname, '../content')
    const filePath = path.join(contentDir, filename)

    if (fs.existsSync(filePath)) {
      console.error(`❌ File ${filename} already exists!`)
      process.exit(1)
    }

    fs.writeFileSync(filePath, frontmatter)
    console.log(`\n✅ Created file: content/${filename}`)

    // 4. Run add-article.js
    const addToLib = await ask('\n📚 Add to blog-utils.ts now? (y/n)', 'y')
    if (addToLib.toLowerCase() === 'y') {
      try {
        console.log('Running add-article.js...')
        const scriptPath = path.join(__dirname, 'add-article.js')
        execSync(`node "${scriptPath}" "${filePath}"`, { stdio: 'inherit' })
      } catch (e) {
        console.error('❌ Failed to add article to library.')
      }
    } else {
      console.log(`\nℹ️  You can add it later with: npm run add-post content/${filename}`)
    }

    console.log('\n✨ Done! Happy writing!')

  } catch (error) {
    console.error('\n❌ Error:', error)
  } finally {
    rl.close()
  }
}

main()
