import React, { useState } from 'react'
import axios from 'axios';

const App = () => {
  const [prompt, setPrompt] = useState('');
  const [colors, setColors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(null);
  const [darkMode, setDarkMode] = useState(true);

  const handleGenerate = async () => {
    setLoading(true);
    setColors([]);

    try {
      const response = await axios.post(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          model: "openai/gpt-3.5-turbo",
          messages: [
            {
              role: "user",
              content: `Give me exactly 5 hex color codes for this theme: ${prompt}`
            }
          ]
        },
        {
          headers: {
            Authorization: `Bearer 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`,
            'Content-Type': 'application/json',
          }
        }
      );

      const result = response.data.choices[0].message.content;
      const extracted = result.match(/#([0-9a-fA-F]{6})/g) || [];

      if (extracted.length > 0) {
        setColors(extracted);
      } else {
        setColors(["#FF5733", "#33FF57", "#3357FF", "#F333FF", "#33FFF5"]);
      }

      console.log(response.data);

    } catch (error) {
      console.log("Error generating palette:", error);
    } finally {
      setLoading(false);
    }
  };

  // Copy to clipboard when clicking a card
  const handleCopy = (col) => {
    navigator.clipboard.writeText(col);
    setCopied(col);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className={`${darkMode ? "bg-[#1E1B4B] text-white" : "bg-gray-100 text-gray-900"} min-h-screen flex flex-col items-center px-4 py-10 transition-colors`}>
      
      {/* Header + Dark Mode Toggle */}
      <div className='flex justify-between items-center w-full max-w-3xl mb-6'>
        <h1 className='text-3xl font-bold'>🎨 AI Color Palette</h1>
        <button
          onClick={() => setDarkMode(!darkMode)}
          className='px-4 py-2 rounded border'
        >
          {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
        </button>
      </div>

      {/* Input */}
      <input
        type="text"
        placeholder='Enter a theme (e.g. Love, Nature, Ocean)'
        className={`w-full max-w-md border p-3 rounded ${darkMode ? "bg-[#1E1B4B] text-white border-gray-500" : "bg-white text-black border-gray-300"}`}
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
      />

      {/* Button */}
      <button
        className='mt-4 bg-[#FF6B6B] text-white px-6 py-2 rounded hover:bg-[#FF4C4C] transition-colors'
        disabled={loading}
        onClick={handleGenerate}
      >
        {loading ? "Generating..." : "Generate Palette"}
      </button>

      {/* Colors Grid */}
      {colors.length > 0 && (
        <div className='grid grid-cols-1 sm:grid-cols-3 md:grid-cols-5 gap-6 mt-10'>
          {colors.map((col, index) => (
            <div 
              key={index} 
              className='flex flex-col items-center cursor-pointer p-3 rounded-lg hover:scale-105 transition-transform'
              onClick={() => handleCopy(col)}
            >
              <div 
                className='w-32 h-32 rounded mb-2 shadow-lg' 
                style={{ backgroundColor: col }}
              ></div>
              <p className='text-lg font-mono'>
                {copied === col ? "✅ Copied!" : col}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default App;
