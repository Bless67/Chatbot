import { GoogleGenAI } from "@google/genai";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import {
  FaPaperPlane,
  FaSpinner,
  FaComments,
  FaWandMagicSparkles,
  FaCopy,
  FaCheck,
} from "react-icons/fa6";

const ai = new GoogleGenAI({
  apiKey: import.meta.env.VITE_GEMINI_API_KEY,
});

const MessageBubble = ({ message, role, index, onCopy, isCopied }) => {
  const isUser = role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.4,
        delay: index * 0.05,
        ease: "easeOut",
      }}
      className={`flex ${isUser ? "justify-end" : "justify-start"}`}
    >
      <motion.div
        whileHover={{ y: -2 }}
        transition={{ duration: 0.2 }}
        className={`group relative max-w-2xl rounded-2xl px-4 py-3 transition-all duration-200 ${
          isUser
            ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg hover:shadow-blue-500/30"
            : "bg-slate-800/60 backdrop-blur-sm border border-slate-700/50 text-slate-100 hover:bg-slate-800/80"
        }`}
      >
        <div className="max-w-none">
          {isUser ? (
            <p className="text-base leading-relaxed m-0">{message}</p>
          ) : (
            <div className="text-sm leading-relaxed space-y-2">
              <ReactMarkdown
                components={{
                  h1: ({ node, ...props }) => (
                    <h1
                      className="text-lg font-bold text-white mt-4 mb-2"
                      {...props}
                    />
                  ),
                  h2: ({ node, ...props }) => (
                    <h2
                      className="text-base font-bold text-white mt-3 mb-2"
                      {...props}
                    />
                  ),
                  h3: ({ node, ...props }) => (
                    <h3
                      className="text-sm font-bold text-white mt-2 mb-1"
                      {...props}
                    />
                  ),
                  p: ({ node, ...props }) => (
                    <p className="text-slate-100" {...props} />
                  ),
                  strong: ({ node, ...props }) => (
                    <strong className="font-semibold text-white" {...props} />
                  ),
                  em: ({ node, ...props }) => (
                    <em className="italic text-slate-200" {...props} />
                  ),
                  a: ({ node, ...props }) => (
                    <a
                      className="text-blue-400 underline hover:text-blue-300"
                      {...props}
                    />
                  ),
                  code: ({ node, inline, ...props }) => (
                    <code
                      className={`${
                        inline
                          ? "bg-slate-900/50 text-cyan-400 px-1.5 py-0.5 rounded text-xs"
                          : "block bg-slate-900/80 text-cyan-400 p-3 rounded-lg my-2 overflow-x-auto"
                      }`}
                      {...props}
                    />
                  ),
                  pre: ({ node, ...props }) => (
                    <pre
                      className="bg-slate-900/80 border border-slate-700/50 rounded-lg p-3 overflow-x-auto my-2"
                      {...props}
                    />
                  ),
                  ul: ({ node, ...props }) => (
                    <ul
                      className="list-disc list-inside ml-2 space-y-1 text-slate-100"
                      {...props}
                    />
                  ),
                  ol: ({ node, ...props }) => (
                    <ol
                      className="list-decimal list-inside ml-2 space-y-1 text-slate-100"
                      {...props}
                    />
                  ),
                  li: ({ node, ...props }) => (
                    <li className="text-slate-100" {...props} />
                  ),
                  blockquote: ({ node, ...props }) => (
                    <blockquote
                      className="border-l-4 border-blue-400 pl-4 italic text-slate-300 my-2"
                      {...props}
                    />
                  ),
                }}
                remarkPlugins={[remarkMath]}
                rehypePlugins={[rehypeKatex]}
              >
                {message}
              </ReactMarkdown>
            </div>
          )}
        </div>

        {!isUser && (
          <motion.button
            initial={{ opacity: 1, scale: 0.8 }}
            whileHover={{ opacity: 1, scale: 1 }}
            onClick={() => onCopy(message, index)}
            className="absolute -top-8 right-0 p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity hover:bg-slate-700/50"
            title="Copy to clipboard"
          >
            <motion.div
              key={isCopied ? "check" : "copy"}
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 180 }}
              transition={{ duration: 0.2 }}
            >
              {isCopied ? (
                <FaCheck className="w-4 h-4 text-green-400" />
              ) : (
                <FaCopy className="w-4 h-4 text-slate-400" />
              )}
            </motion.div>
          </motion.button>
        )}
      </motion.div>
    </motion.div>
  );
};

const TypingIndicator = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="flex justify-start"
    >
      <div className="flex items-center gap-2 bg-slate-800/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl px-4 py-3">
        <div className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-2 h-2 rounded-full bg-blue-400"
              animate={{ y: [0, -8, 0] }}
              transition={{
                duration: 1.4,
                delay: i * 0.2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>
        <span className="text-sm text-slate-300">Thinking...</span>
      </div>
    </motion.div>
  );
};

const EmptyState = () => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="h-full flex flex-col items-center justify-center text-center py-20"
    >
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        className="mb-6 p-4 rounded-full bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20"
      >
        <FaComments className="w-12 h-12 text-blue-400" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <h2 className="text-2xl font-semibold text-white mb-2">
          Start a Conversation
        </h2>
      </motion.div>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="text-slate-400 max-w-xs"
      >
        Ask me anything. I can help with writing, analysis, coding, math, and
        much more.
      </motion.p>
    </motion.div>
  );
};

const App = () => {
  const [chat, setChat] = useState(null);
  const [userPrompt, setUserPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [copied, setCopied] = useState(null);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const initChat = async () => {
      try {
        const newChat = ai.chats.create({
          model: "gemini-3-flash-preview",
        });
        setChat(newChat);
      } catch (error) {
        console.error("Failed to initialize chat:", error);
      }
    };

    initChat();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history, loading]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSend = async () => {
    if (!userPrompt.trim() || !chat || loading) return;

    const prompt = userPrompt;
    setUserPrompt("");
    setLoading(true);

    setHistory((prev) => [...prev, { role: "user", message: prompt }]);

    try {
      const response = await chat.sendMessage({ message: prompt });
      setHistory((prev) => [...prev, { role: "ai", message: response.text }]);
    } catch (error) {
      console.error(error);
      setHistory((prev) => [
        ...prev,
        {
          role: "ai",
          message: error.message,
        },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const copyToClipboard = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopied(index);
    setTimeout(() => setCopied(null), 2000);
  };

  const isEmpty = history.length === 0 && !loading;

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 overflow-hidden">
      <motion.header
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-xl px-6 py-4 shadow-lg"
      >
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500"
          >
            <FaWandMagicSparkles className="w-5 h-5 text-white" />
          </motion.div>
          <div>
            <h1 className="text-xl font-semibold text-white tracking-tight">
              AI Chat
            </h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-sm text-slate-400"
            >
              Powered by Gemini 3 Flash
            </motion.p>
          </div>
        </div>
      </motion.header>
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <AnimatePresence mode="wait">
            {isEmpty ? (
              <EmptyState key="empty" />
            ) : (
              <motion.div
                key="chat"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6 pb-4"
              >
                {history.map((item, index) => (
                  <MessageBubble
                    key={index}
                    message={item.message}
                    role={item.role}
                    index={index}
                    onCopy={copyToClipboard}
                    isCopied={copied === index}
                  />
                ))}

                <AnimatePresence>
                  {loading && <TypingIndicator key="typing" />}
                </AnimatePresence>

                <div ref={bottomRef} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
      {/* Input Footer */}
      <motion.footer
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="border-t border-slate-800 bg-slate-900/50 backdrop-blur-xl px-6 py-4 shadow-lg"
      >
        <div className="max-w-4xl mx-auto">
          <div className="flex gap-3">
            <motion.input
              ref={inputRef}
              whileFocus={{
                boxShadow: "0 0 20px rgba(59, 130, 246, 0.3)",
              }}
              className="flex-1 bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-all duration-200"
              value={userPrompt}
              onChange={(e) => setUserPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Type your message... (Shift+Enter for new line)"
              disabled={!chat || loading}
            />

            <motion.button
              onClick={handleSend}
              disabled={loading || !chat || !userPrompt.trim()}
              whileHover={{
                scale: 1.05,
              }}
              whileTap={{
                scale: 0.95,
              }}
              className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white px-5 rounded-xl font-medium transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg hover:shadow-blue-500/20"
            >
              <AnimatePresence mode="wait">
                {loading ? (
                  <motion.div
                    key="loader"
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0, rotate: 180 }}
                    transition={{ duration: 0.2 }}
                  >
                    <FaSpinner className="w-5 h-5 animate-spin" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="send"
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0, rotate: 180 }}
                    transition={{ duration: 0.2 }}
                  >
                    <FaPaperPlane className="w-5 h-5" />
                  </motion.div>
                )}
              </AnimatePresence>
              <span className="hidden sm:inline">Send</span>
            </motion.button>
          </div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-xs text-slate-500 mt-2"
          >
            {!chat
              ? "Initializing chat..."
              : "Press Enter to send, Shift+Enter for new line"}
          </motion.p>
        </div>
      </motion.footer>
    </div>
  );
};

export default App;
