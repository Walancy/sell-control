const fs = require('fs');
const path = require('path');
const toIco = require('to-ico');
const sharp = require('sharp');

async function convertSvgToIco() {
  try {
    const svgPath = path.join(__dirname, '../public/icon-marialis.svg');
    const icoPath = path.join(__dirname, '../public/icon-marialis.ico');
    
    // Read SVG file
    const svgBuffer = fs.readFileSync(svgPath);
    
    // Create PNG buffers in different sizes (256x256, 128x128, 64x64, 48x48, 32x32, 16x16)
    const sizes = [256, 128, 64, 48, 32, 16];
    const pngBuffers = await Promise.all(
      sizes.map(size =>
        sharp(svgBuffer)
          .resize(size, size)
          .png()
          .toBuffer()
      )
    );
    
    // Convert to ICO
    const icoBuffer = await toIco(pngBuffers);
    
    // Write ICO file
    fs.writeFileSync(icoPath, icoBuffer);
    
    console.log('✓ Icon converted successfully: icon-marialis.ico');
  } catch (error) {
    console.error('Error converting icon:', error);
    process.exit(1);
  }
}

convertSvgToIco();
