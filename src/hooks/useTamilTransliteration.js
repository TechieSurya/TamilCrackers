import { useState, useRef } from "react";

/**
 * ✅ Tanglish → Tamil Transliteration Hook
 * Uses Google Input Tools API (no JS script required)
 * Works perfectly with React Input & Textarea
 */
export default function useTamilTransliteration() {
  const [enabled, setEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const typingTimeout = useRef(null);

  // Toggle Transliteration
  const toggle = () => setEnabled((prev) => !prev);

  // Transliterate single word or phrase
  const transliterate = async (text) => {
    if (!text.trim()) return text;
    try {
      const response = await fetch(
        `https://inputtools.google.com/request?text=${encodeURIComponent(
          text
        )}&itc=ta-t-i0-und&num=1&ie=utf-8&oe=utf-8`
      );
      const data = await response.json();
      if (data[0] === "SUCCESS" && data[1]?.[0]?.[1]?.[0]) {
        return data[1][0][1][0];
      }
    } catch (error) {
      console.error("Transliteration failed:", error);
    }
    return text;
  };

  // Handles Input change (calls transliteration API)
  const handleChange = async (text, setValue) => {
    if (!enabled) return setValue(text);

    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(async () => {
      setIsLoading(true);
      const tamilText = await transliterate(text);
      setValue(tamilText);
      setIsLoading(false);
    }, 100);
  };

  return { enabled, toggle, handleChange, isLoading };
}
