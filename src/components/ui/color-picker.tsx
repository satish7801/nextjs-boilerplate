"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";

interface ColorPickerProps {
    value?: string; // HSL format: "262 52% 47%"
    onChange: (value: string) => void;
    defaultValue?: string;
}

// Helper to convert HSL string to hex
function hslToHex(h: number, s: number, l: number): string {
    l /= 100;
    const a = s * Math.min(l, 1 - l) / 100;
    const f = (n: number) => {
        const k = (n + h / 30) % 12;
        const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
        return Math.round(255 * color).toString(16).padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`;
}

// Helper to convert hex to HSL
function hexToHSL(hex: string): { h: number; s: number; l: number } {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0, s = 0, l = (max + min) / 2;

    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
            case g: h = ((b - r) / d + 2) / 6; break;
            case b: h = ((r - g) / d + 4) / 6; break;
        }
    }

    return {
        h: Math.round(h * 360),
        s: Math.round(s * 100),
        l: Math.round(l * 100)
    };
}

export function ColorPicker({ value, onChange, defaultValue }: ColorPickerProps) {
    const hslValue = value || defaultValue || "0 0% 0%";
    const [h, s, l] = hslValue.split(" ").map((v, i) => parseFloat(v.replace("%", "")));
    const hexValue = hslToHex(h, s, l);

    const [hex, setHex] = useState(hexValue);

    useEffect(() => {
        setHex(hexValue);
    }, [hexValue]);

    const handleHexChange = (newHex: string) => {
        setHex(newHex);
        if (/^#[0-9A-Fa-f]{6}$/.test(newHex)) {
            const hsl = hexToHSL(newHex);
            onChange(`${hsl.h} ${hsl.s}% ${hsl.l}%`);
        }
    };

    const handleHSLChange = (component: 'h' | 's' | 'l', newValue: number) => {
        const newH = component === 'h' ? newValue : h;
        const newS = component === 's' ? newValue : s;
        const newL = component === 'l' ? newValue : l;
        onChange(`${newH} ${newS}% ${newL}%`);
    };

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="outline" className="w-full justify-start text-left font-normal">
                    <div className="flex items-center gap-2 w-full">
                        <div
                            className="h-6 w-6 rounded border-2 border-border"
                            style={{ backgroundColor: `hsl(${hslValue})` }}
                        />
                        <span className="flex-1 font-mono text-sm">{hslValue}</span>
                    </div>
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80">
                <div className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Hex</label>
                        <Input
                            value={hex}
                            onChange={(e) => handleHexChange(e.target.value)}
                            className="font-mono"
                            placeholder="#000000"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Hue: {h}°</label>
                        <input
                            type="range"
                            min="0"
                            max="360"
                            value={h}
                            onChange={(e) => handleHSLChange('h', parseInt(e.target.value))}
                            className="w-full"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Saturation: {s}%</label>
                        <input
                            type="range"
                            min="0"
                            max="100"
                            value={s}
                            onChange={(e) => handleHSLChange('s', parseInt(e.target.value))}
                            className="w-full"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Lightness: {l}%</label>
                        <input
                            type="range"
                            min="0"
                            max="100"
                            value={l}
                            onChange={(e) => handleHSLChange('l', parseInt(e.target.value))}
                            className="w-full"
                        />
                    </div>
                    <div className="flex items-center justify-center">
                        <div
                            className="w-full h-16 rounded-md border-2 border-border"
                            style={{ backgroundColor: `hsl(${hslValue})` }}
                        />
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
}
