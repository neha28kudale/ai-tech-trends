import React from 'react';

const ContentCard = ({ item }) => {
  const formatTime = (pubDate) => {
    const now = new Date();
    const date = new Date(pubDate);
    const diff = now - date;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <a href={item?.link} target="_blank" rel="noopener noreferrer" className="group block">
      <div className="bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-200 hover:border-gray-300 overflow-hidden h-full">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded-full">
            {item?.source || 'Source'}
          </span>
          <span className="text-xs text-gray-500">{formatTime(item?.pub_date)}</span>
        </div>

        {/* Title */}
        <h3 className="font-bold text-gray-900 text-base lg:text-lg mb-3 leading-tight group-hover:text-blue-600 transition-colors line-clamp-2">
          {item?.title || 'Loading title...'}
        </h3>

        {/* Summary */}
        <p className="text-gray-600 text-sm leading-relaxed line-clamp-3 mb-6">
          {item?.summary || 'Loading summary...'}
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <span className="text-xs font-medium text-gray-700 bg-gray-50 px-3 py-1 rounded-lg">
            {item?.category?.replace('-', ' ')?.toUpperCase() || 'CATEGORY'}
          </span>
          <div className="flex items-center gap-2">
            <button className="w-9 h-9 hover:bg-gray-100 rounded-xl flex items-center justify-center transition-all group-hover:scale-110">
              <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
            </button>
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-ping"></div>
          </div>
        </div>
      </div>
    </a>
  );
};

export default ContentCard;
