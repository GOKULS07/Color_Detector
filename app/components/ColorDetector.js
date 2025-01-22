'use client'

import React, { useState, useRef, useCallback } from 'react'
import ColorThief from 'colorthief'
import namer from 'color-namer'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Upload, ImageIcon, Droplet, Download } from 'lucide-react'

export default function ColorDetector() {
  const [colors, setColors] = useState([])
  const [colorNames, setColorNames] = useState([])
  const [selectedColor, setSelectedColor] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [colorHistory, setColorHistory] = useState([])
  const fileInputRef = useRef(null)

  const handleImageUpload = useCallback((event) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        setImagePreview(e.target.result)
        const img = new Image()
        img.onload = () => {
          const colorThief = new ColorThief()
          const palette = colorThief.getPalette(img, 8)
          const hexColors = palette.map((color) => rgbToHex(color[0], color[1], color[2]))
          setColors(hexColors)

          const names = hexColors.map((color) => {
            const name = namer(color).ntc[0].name
            return name
          })
          setColorNames(names)
        }
        img.src = e.target.result
      }
      reader.readAsDataURL(file)
    }
  }, [])

  const rgbToHex = useCallback((r, g, b) => {
    return '#' + [r, g, b].map(x => {
      const hex = x.toString(16)
      return hex.length === 1 ? '0' + hex : hex
    }).join('')
  }, [])

  const hexToRgb = useCallback((hex) => {
    const bigint = parseInt(hex.slice(1), 16)
    return {
      r: (bigint >> 16) & 255,
      g: (bigint >> 8) & 255,
      b: bigint & 255,
    }
  }, [])

  const rgbToHsl = useCallback(({ r, g, b }) => {
    r /= 255
    g /= 255
    b /= 255
    const max = Math.max(r, g, b)
    const min = Math.min(r, g, b)
    let h, s, l = (max + min) / 2

    if (max === min) {
      h = s = 0 // Achromatic
    } else {
      const d = max - min
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break
        case g: h = (b - r) / d + 2; break
        case b: h = (r - g) / d + 4; break
        default: break
      }
      h /= 6
    }

    return {
      h: Math.round(h * 360),
      s: Math.round(s * 100),
      l: Math.round(l * 100),
    }
  }, [])

  const handleButtonClick = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const handleColorClick = useCallback((color, name) => {
    const rgb = hexToRgb(color)
    const hsl = rgbToHsl(rgb)
    const colorDetails = { hex: color, name, rgb, hsl }
    setSelectedColor(colorDetails)
    setColorHistory((prev) => [colorDetails, ...prev])
  }, [hexToRgb, rgbToHsl])

  const handleCopyToClipboard = useCallback((text) => {
    navigator.clipboard.writeText(text)
    alert(`Copied ${text} to clipboard!`)
  }, [])

  const handleDownloadPalette = useCallback(() => {
    const paletteData = colors.map((color, index) => ({
      hex: color,
      name: colorNames[index],
    }))
    const blob = new Blob([JSON.stringify(paletteData, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "color-palette.json"
    link.click()
  }, [colors, colorNames])

  return (
    <Card className="w-full max-w-3xl mx-auto overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-primary to-primary-foreground text-primary-foreground">
        <CardTitle className="text-3xl font-bold text-center">Color Code Detection</CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <div className="flex flex-col items-center space-y-6">
          <Button 
            onClick={handleButtonClick}
            className="group relative overflow-hidden bg-primary hover:bg-primary/90 text-primary-foreground transition-all duration-300 ease-in-out transform hover:scale-105"
          >
            <Upload className="mr-2 h-4 w-4" />
            Upload Image
          </Button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageUpload}
            accept="image/*"
            className="hidden"
          />

          {imagePreview && (
            <div className="w-full max-w-md mx-auto relative overflow-hidden rounded-lg shadow-lg">
              <img src={imagePreview} alt="Uploaded" className="w-full h-auto" />
            </div>
          )}

          {colors.length > 0 && (
            <div className="w-full space-y-4">
              <h3 className="text-xl font-semibold text-center text-primary">Extracted Color Palette</h3>
              <div className="flex flex-wrap justify-center gap-4">
                {colors.map((color, index) => (
                  <button
                    key={index}
                    onClick={() => handleColorClick(color, colorNames[index])}
                    className="w-16 h-16 rounded-full shadow-lg"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <Button
                onClick={handleDownloadPalette}
                className="mt-4 bg-secondary hover:bg-secondary/90 text-secondary-foreground"
              >
                <Download className="mr-2 h-4 w-4" />
                Download Palette
              </Button>
            </div>
          )}

          {selectedColor && (
            <Card className="w-full max-w-md bg-gradient-to-br from-background to-muted">
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-center text-primary">Selected Color</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col items-center space-y-4">
                <div 
                  className="w-24 h-24 rounded-full shadow-inner"
                  style={{ backgroundColor: selectedColor.hex }}
                />
                <div>
                  <p className="text-lg font-semibold">Name: {selectedColor.name}</p>
                  <p>HEX: {selectedColor.hex}</p>
                  <p>RGB: {`${selectedColor.rgb.r}, ${selectedColor.rgb.g}, ${selectedColor.rgb.b}`}</p>
                  <p>HSL: {`${selectedColor.hsl.h}°, ${selectedColor.hsl.s}%, ${selectedColor.hsl.l}%`}</p>
                  <Button
                    onClick={() => handleCopyToClipboard(selectedColor.hex)}
                    className="mt-2 bg-primary hover:bg-primary/90 text-primary-foreground"
                  >
                    Copy HEX to Clipboard
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {colorHistory.length > 0 && (
            <div className="w-full space-y-4">
              <h3 className="text-xl font-semibold text-center text-primary">Color History</h3>
              <div className="flex flex-wrap justify-center gap-4">
                {colorHistory.map((color, index) => (
                  <div key={index} className="text-center">
                    <div
                      className="w-12 h-12 rounded-full shadow-lg"
                      style={{ backgroundColor: color.hex }}
                    />
                    <p className="text-sm mt-2">{color.name}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
