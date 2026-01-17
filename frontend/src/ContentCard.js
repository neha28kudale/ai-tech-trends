import React from 'react';

export default function ContentCard({ item }) {
  const saveItem = () => {
    alert('Saved to Read Later! (Feature coming soon)');
  };

  return (
    <div className="group bg-gray-900/50 backdrop-blur-xl p-8 rounded-3xl hover:bg-gray-800/70 border border-gray-700/50 hover:border-blue-500/50 transition-all duration-300 shadow-2xl hover:shadow-blue-500/10 hover:-translate-y-2">
      <h3 className="font-bold text-xl mb-4 line-clamp-2 group-hover:text-blue-400 transition-colors">
        {item.title}
      </h3>
      <p className="text-gray-400 mb-6 line-clamp-3 leading-relaxed">{item.summary}</p>
      <div className="flex justify-between items-center text-sm">
        <span className="px-3 py-1 bg-gray-700/50 rounded-full text-xs">{item.category?.replace('-', ' ').toUpperCase()}</span>
        <div className="flex gap-3">
          <button
            onClick={saveItem}
            className="px-4 py-2 bg-green-600/80 hover:bg-green-500 text-white rounded-xl text-xs font-medium transition-all hover:scale-105"
          >
            💾 Save
          </button>
          <a
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-blue-400 transition-colors"
          >
            Read →
          </a>
        </div>
      </div>
    </div>
  );
}
