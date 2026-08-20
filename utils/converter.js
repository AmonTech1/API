// utils/converter.js - Audio Converter
const ffmpeg = require('fluent-ffmpeg');
const fs = require('fs');
const path = require('path');

/**
 * Convert audio buffer to MP3 format
 * @param {Buffer} buffer - Input audio buffer
 * @param {string} inputFormat - Format of input audio (m4a, ogg, wav, etc.)
 * @returns {Promise<Buffer>} - MP3 audio buffer
 */
async function toAudio(buffer, inputFormat = 'm4a') {
    return new Promise((resolve, reject) => {
        const tempDir = path.join(process.cwd(), 'temp');
        if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });
        
        const inputPath = path.join(tempDir, `input_${Date.now()}.${inputFormat}`);
        const outputPath = path.join(tempDir, `output_${Date.now()}.mp3`);
        
        fs.writeFileSync(inputPath, buffer);
        
        ffmpeg(inputPath)
            .toFormat('mp3')
            .audioBitrate(128)
            .audioFrequency(44100)
            .on('end', () => {
                try {
                    const outputBuffer = fs.readFileSync(outputPath);
                    fs.unlinkSync(inputPath);
                    fs.unlinkSync(outputPath);
                    resolve(outputBuffer);
                } catch (err) {
                    reject(err);
                }
            })
            .on('error', (err) => {
                try {
                    if (fs.existsSync(inputPath)) fs.unlinkSync(inputPath);
                    if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
                } catch (e) {}
                reject(err);
            })
            .save(outputPath);
    });
}

module.exports = { toAudio };
