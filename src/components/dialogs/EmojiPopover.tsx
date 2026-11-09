import React, { useState } from 'react';
import { Search, X } from 'lucide-react';

interface EmojiPopoverProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertEmoji: (emoji: string) => void;
}

const EMOJI_CATEGORIES = [
  {
    name: 'Smileys',
    icon: '😀',
    emojis: [
      '😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '🙃', '😉', '😊',
      '😇', '🥰', '😍', '🤩', '😘', '😗', '😚', '😋', '😛', '😜', '🤪', '😝',
      '🤑', '🤗', '🤭', '🤫', '🤔', '🤐', '🤨', '😐', '😑', '😶', '😏', '😒',
      '🙄', '😬', '🤥', '😌', '😔', '😪', '🤤', '😴', '😷', '🤒', '🤕', '🤢',
      '🤮', '🤧', '🥵', '🥶', '🥴', '😵', '🤯', '🤠', '🥳', '😎', '🤓', '🧐',
      '😕', '😟', '🙁', '😮', '😯', '😲', '😳', '🥺', '😦', '😧', '😨', '😰',
      '😥', '😢', '😭', '😱', '😖', '😣', '😞', '😓', '😩', '😫', '🥱', '😤',
      '😡', '😠', '🤬', '💀', '💩', '🤡', '👻', '👽', '👾', '🤖',
    ],
  },
  {
    name: 'People & Hands',
    icon: '👋',
    emojis: [
      '👋', '🤚', '🖐️', '✋', '🖖', '👌', '🤌', '🤏', '✌️', '🤞', '🤟', '🤘',
      '🤙', '👈', '👉', '👆', '🖕', '👇', '☝️', '👍', '👎', '✊', '👊', '🤛',
      '🤜', '👏', '🙌', '👐', '🤲', '🤝', '🙏', '✍️', '💅', '🤳', '💪', '🦾',
      '🦵', '🦿', '🦶', '👂', '🦻', '👃', '🧠', '🫀', '🫁', '🦷', '🦴', '👀',
      '👁️', '👅', '👄', '👶', '🧒', '👦', '👧', '🧑', '👱', '👨', '🧔', '👩',
    ],
  },
  {
    name: 'Nature & Animals',
    icon: '🌿',
    emojis: [
      '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮',
      '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🐤', '🦆', '🦅', '🦉', '🦇', '🐺',
      '🐗', '🐴', '🦄', '🐝', '🐛', '🦋', '🐌', '🐞', '🐜', '🦟', '🐢', '🐍',
      '🦎', '🐙', '🦑', '🦐', '🦞', '🦀', '🐡', '🐠', '🐟', '🐬', '🐳', '🦈',
      '🌲', '🌳', '🌴', '🌵', '🌷', '🌸', '🌹', '🌺', '🌻', '🌼', '🌾', '🌿',
      '🍀', '🍁', '🍂', '🍃', '☀️', '⛅', '🌧️', '⛈️', '🌈', '⭐', '🌟', '✨',
    ],
  },
  {
    name: 'Food & Drink',
    icon: '☕',
    emojis: [
      '🍏', '🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🫐', '🍈', '🍒',
      '🍑', '🥭', '🍍', '🥥', '🥝', '🍅', '🥑', '🥦', '🥬', '🥒', '🌽', '🥕',
      '🥐', '🥯', '🍞', '🥖', '🥨', '🧀', '🥚', '🍳', '🥞', '🧇', '🥓', '🥩',
      '🍗', '🍖', '🌭', '🍔', '🍟', '🍕', '🥪', '🥙', '🌮', '🌯', '🥗', '🍝',
      '🍜', '🍲', '🍛', '🍣', '🍱', '🥟', '🍤', '🍙', '🍚', '🍰', '🎂', '🧁',
      '🍫', '🍬', '🍭', '🍩', '🍪', '☕', '🍵', '🧃', '🥤', '🍶', '🍺', '🍻',
    ],
  },
  {
    name: 'Objects',
    icon: '💡',
    emojis: [
      '💡', '🔦', '🕯️', '💵', '💶', '💷', '💰', '💳', '💎', '⚖️', '🔧', '🔨',
      '⚙️', '🧱', '⛓️', '🧲', '💣', '🛡️', '🔮', '💈', '🔭', '🔬', '💊', '🩹',
      '🧹', '🔑', '🗝️', '🚪', '🪑', '🛋️', '🛏️', '🎁', '🎈', '🎉', '🎊', '📧',
      '📦', '🏷️', '📜', '📄', '📑', '📊', '📈', '📉', '🗒️', '🗓️', '📅', '📇',
      '📋', '📁', '📂', '🗂️', '📰', '📓', '📕', '📗', '📘', '📚', '📖', '🔖',
      '🔗', '📎', '🖇️', '📐', '📏', '📌', '📍', '✂️', '🖊️', '🖋️', '📝', '✏️',
      '🔍', '🔎', '🔒', '🔓', '🔏', '🎯', '🏆', '🥇', '🥈', '🥉', '⚽', '🏀',
    ],
  },
  {
    name: 'Symbols',
    icon: '⭐',
    emojis: [
      '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕',
      '💞', '💓', '💗', '💖', '💘', '💝', '💟', '☮️', '✝️', '☪️', '🕉️', '☸️',
      '✡️', '🔯', '🕎', '☯️', '☦️', '🛐', '♈', '♉', '♊', '♋', '♌', '♍',
      '♎', '♏', '♐', '♑', '♒', '♓', '🆔', '⚛️', '💯', '💢', '💥', '💫',
      '💬', '💭', '🗯️', '💤', '🌐', '🌀', '🛑', '⛔', '🚫', '❌', '⭕', '✅',
      '☑️', '✔️', '➕', '➖', '➗', '🟰', '❓', '❔', '❕', '❗', '🪙', '⭐',
      '🌟', '✨', '⚡', '🔥', '🚀', '🛸', '⚠️', '🚩', '🏁', '🏳️', '🏴', '🎌',
    ],
  },
];

export const EmojiPopover: React.FC<EmojiPopoverProps> = ({ isOpen, onClose, onInsertEmoji }) => {
  const [activeCategory, setActiveCategory] = useState(EMOJI_CATEGORIES[0].name);
  const [search, setSearch] = useState('');

  if (!isOpen) return null;

  const currentCat = EMOJI_CATEGORIES.find((c) => c.name === activeCategory) || EMOJI_CATEGORIES[0];

  const emojisToDisplay = search.trim()
    ? EMOJI_CATEGORIES.flatMap((c) => c.emojis)
    : currentCat.emojis;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="absolute top-14 right-0 z-50 bg-white border border-slate-300 rounded-lg shadow-2xl w-80 overflow-hidden animate-in fade-in duration-100 text-slate-800"
    >
      {/* Search Header */}
      <div className="p-2.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2 dark:bg-[#252526] dark:border-slate-700">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search emojis..."
            className="w-full text-xs pl-7 pr-2 py-1 border border-slate-300 rounded bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] outline-none focus:border-[#185ABD]"
          />
        </div>
        <button
          onClick={onClose}
          className="p-1 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-600 transition"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Category Tabs */}
      {!search && (
        <div className="flex items-center justify-around bg-slate-100/70 border-b border-slate-200 px-1 py-1">
          {EMOJI_CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              onClick={() => setActiveCategory(cat.name)}
              className={`p-1.5 rounded-md transition text-sm cursor-pointer ${
                activeCategory === cat.name
                  ? 'bg-white shadow-xs scale-110 border border-[#185ABD] ring-2 ring-[#185ABD]/30'
                  : 'hover:bg-slate-200 opacity-70 hover:opacity-100'
              }`}
              title={cat.name}
            >
              {cat.icon}
            </button>
          ))}
        </div>
      )}

      {/* Emoji Grid */}
      <div className="p-2.5 max-h-56 overflow-y-auto grid grid-cols-8 gap-1 scrollbar-thin">
        {emojisToDisplay.map((emoji, idx) => (
          <button
            key={`${emoji}-${idx}`}
            onClick={() => {
              onInsertEmoji(emoji);
              onClose();
            }}
            className="w-8 h-8 flex items-center justify-center text-lg hover:bg-slate-100 rounded-md hover:scale-125 transition cursor-pointer select-none"
            title={emoji}
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
};
