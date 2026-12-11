const fs = require('fs')
const path = require('path')

const filePath = path.join(__dirname, '../lib/blog-utils.ts')
let content = fs.readFileSync(filePath, 'utf8')

console.log('Reading file...')

// Find the last article
const marker = 'slug: "example-article"'
const markerIndex = content.indexOf(marker)

if (markerIndex === -1) {
    console.error('Could not find example-article marker!')
    process.exit(1)
}

// Find the closure of the object
const objectCloseIndex = content.indexOf('}', markerIndex)
if (objectCloseIndex === -1) {
     console.error('Could not find object close!')
     process.exit(1)
}

// Find the closure of the function (next })
const functionCloseIndex = content.indexOf('}', objectCloseIndex + 1)
if (functionCloseIndex === -1) {
    console.error('Could not find function close!')
    process.exit(1)
}

// Check if ] exists between them
const textBetween = content.substring(objectCloseIndex + 1, functionCloseIndex)
if (!textBetween.includes(']')) {
    console.log('Missing bracket detected. Fixing...')
    // Insert ] after object close
    const newContent = content.substring(0, objectCloseIndex + 1) + '\n  ]' + content.substring(objectCloseIndex + 1)
    fs.writeFileSync(filePath, newContent)
    console.log('✅ Fixed!')
} else {
    console.log('Bracket seems to be present.')
}
