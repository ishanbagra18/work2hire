import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import { API_BASE } from '../lib/api';
import { Search, Eye, ArrowRight, Heart, AlertCircle } from 'lucide-react';

// Prevent recreation on every render
const categories = [
  'All', 'Tech & Dev', 'Minimalist', 'Cyberpunk & Terminal', 
  'Technical & HUD', 'Creative & Retro', 'Luxury & Editorial'
];

const templates = [
  { id: 'template1', number: '01', name: 'Neon Dark', category: 'Tech & Dev', description: 'A sleek dark theme featuring vibrant gradient text and clean card-based layouts. Perfect for a modern tech vibe.', previewLink: '/portfolio/template1', dataLink: '/provide-data/template1' },
  { id: 'template2', number: '02', name: 'Bold Minimal', category: 'Minimalist', description: 'A premium, high-contrast black theme with massive typography and minimalist borders. Leaves a strong impact.', previewLink: '/portfolio/template2', dataLink: '/provide-data/template2' },
  { id: 'template3', number: '03', name: 'White Elegance', category: 'Minimalist', description: 'A premium, high-contrast white theme with clean lines and ample whitespace. Exudes sophistication and professionalism.', previewLink: '/portfolio/template3', dataLink: '/provide-data/template3' },
  { id: 'template4', number: '04', name: 'Blueprint Technical', category: 'Technical & HUD', description: 'A navy schematic theme with grid paper, corner brackets, and monospace annotations. Built for engineers who think in diagrams.', previewLink: '/portfolio/template4', dataLink: '/provide-data/template4' },
  { id: 'template5', number: '05', name: 'Neo Brutalist', category: 'Creative & Retro', description: 'A warm scrapbook theme with thick black borders, hard offset shadows, and rotated stickers. Playful, loud, and hard to ignore.', previewLink: '/portfolio/template5', dataLink: '/provide-data/template5' },
  { id: 'template6', number: '06', name: 'Editorial Gallery', category: 'Luxury & Editorial', description: 'An ivory catalogue theme with serif display type, hairline rules, and gallery plate numbering. Quiet, refined, and confident.', previewLink: '/portfolio/template6', dataLink: '/provide-data/template6' },
  { id: 'template7', number: '07', name: 'Aurora Glass', category: 'Tech & Dev', description: 'A sleek, frosted glassmorphism style with vibrant glowing auroras and soft ambient highlights.', previewLink: '/portfolio/template7', dataLink: '/provide-data/template7' },
  { id: 'template8', number: '08', name: 'Cyberpunk Hacker', category: 'Cyberpunk & Terminal', description: 'A high-contrast cybernetic terminal featuring neon highlights, command-line headers, and monospace code blocks.', previewLink: '/portfolio/template8', dataLink: '/provide-data/template8' },
  { id: 'template9', number: '09', name: 'Retro CRT Console', category: 'Creative & Retro', description: 'A vintage green-on-black command line layout with retro CRT styling, cursor blinks, and ASCII accents.', previewLink: '/portfolio/template9', dataLink: '/provide-data/template9' },
  { id: 'template10', number: '10', name: 'Sage Botanical', category: 'Minimalist', description: 'A serene organic layout with sage green and cream tones, serif display typography, and smooth curved shapes.', previewLink: '/portfolio/template10', dataLink: '/provide-data/template10' },
  { id: 'template11', number: '11', name: 'Newspaper Chronicles', category: 'Creative & Retro', description: 'A classic printed broadsheet theme with columnized layouts, drop-cap initials, and aged newsprint tones.', previewLink: '/portfolio/template11', dataLink: '/provide-data/template11' },
  { id: 'template12', number: '12', name: 'Constructivist Swiss', category: 'Creative & Retro', description: 'An asymmetrical Swiss graphic layout utilizing bold primary red, solid black geometric blocks, and massive sans-serif type.', previewLink: '/portfolio/template12', dataLink: '/provide-data/template12' },
  { id: 'template13', number: '13', name: '8-Bit Arcade', category: 'Creative & Retro', description: 'A nostalgic retro game style with pixel-art box borders, health-bar skill meters, and game dialog containers.', previewLink: '/portfolio/template13', dataLink: '/provide-data/template13' },
  { id: 'template14', number: '14', name: 'Tactical HUD', category: 'Technical & HUD', description: 'A technical sci-fi blueprint design with sensor grids, border crosshairs, telemetry charts, and thin coordinate borders.', previewLink: '/portfolio/template14', dataLink: '/provide-data/template14' },
  { id: 'template15', number: '15', name: 'Soft Claymorphism', category: 'Creative & Retro', description: 'A playful, modern 3D clay style featuring pastel hues, bulbous borders, and soft inner shadows.', previewLink: '/portfolio/template15', dataLink: '/provide-data/template15' },
  { id: 'template16', number: '16', name: 'Vaporwave Synth', category: 'Cyberpunk & Terminal', description: 'An 80s retrowave aesthetic featuring magenta/cyan dual glow gradients, synth grid lines, and neon badges.', previewLink: '/portfolio/template16', dataLink: '/provide-data/template16' },
  { id: 'template17', number: '17', name: 'Minimalist Monolith', category: 'Minimalist', description: 'An ultra-modern titanium slate layout with clean borders, glassmorphic panels, and refined typography.', previewLink: '/portfolio/template17', dataLink: '/provide-data/template17' },
  { id: 'template18', number: '18', name: 'Nordic Minimalist Light', category: 'Minimalist', description: 'A serene Scandinavian design with warm beige, eggshell white, charcoal serif type, and airy spacing.', previewLink: '/portfolio/template18', dataLink: '/provide-data/template18' },
  { id: 'template19', number: '19', name: 'Terminal Matrix Green', category: 'Cyberpunk & Terminal', description: 'A phosphorescent cyberpunk hacker terminal featuring electric emerald matrix code, prompt headers, and shell boxes.', previewLink: '/portfolio/template19', dataLink: '/provide-data/template19' },
  { id: 'template20', number: '20', name: 'Luxury Gold Velvet', category: 'Luxury & Editorial', description: 'A high-end obsidian theme featuring champagne gold accents, delicate borders, luxury serif display type, and golden ambient glows.', previewLink: '/portfolio/template20', dataLink: '/provide-data/template20' }
];

// Animation Variants
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 300, damping: 24 } },
  exit: { opacity: 0, scale: 0.95, transition: { duration: 0.2 } }
};

const ViewTemplates = () => {
  const navigate = useNavigate();
  const [likes, setLikes] = useState({});
  const [likedTemplates, setLikedTemplates] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isFetchingLikes, setIsFetchingLikes] = useState(true);

  useEffect(() => {
    // Fetch likes from backend
    const fetchLikes = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/templates/likes`);
        const result = await res.json();
        if (res.ok && result.success) {
          const likesMap = result.likes.reduce((acc, l) => {
            acc[l.template_id] = l.likes_count;
            return acc;
          }, {});
          setLikes(likesMap);
        }
      } catch (err) {
        console.error("Failed to fetch template likes:", err);
      } finally {
        setIsFetchingLikes(false);
      }
    };
    fetchLikes();

    // Load local liked state safely
    try {
      const localLiked = JSON.parse(localStorage.getItem('likedTemplates') || '{}');
      setLikedTemplates(localLiked);
    } catch (e) {
      console.warn('LocalStorage access denied or corrupted.');
    }
  }, []);

  const handleLike = async (templateId, e) => {
    e.stopPropagation();
    e.preventDefault(); 
    
    const isCurrentlyLiked = likedTemplates[templateId];

    // Optimistic UI update
    setLikes(prev => ({
      ...prev,
      [templateId]: Math.max(0, (prev[templateId] || 0) + (isCurrentlyLiked ? -1 : 1))
    }));

    const newLiked = { ...likedTemplates, [templateId]: !isCurrentlyLiked };
    setLikedTemplates(newLiked);
    
    try {
      localStorage.setItem('likedTemplates', JSON.stringify(newLiked));
    } catch (e) {
       console.warn('Could not save to localStorage.');
    }

    // Send to backend
    try {
      await fetch(`${API_BASE}/api/templates/like/${templateId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: isCurrentlyLiked ? 'unlike' : 'like' })
      });
    } catch (err) {
      console.error("Failed to toggle template like:", err);
      // Revert optimistic update on failure
      setLikes(prev => ({
        ...prev,
        [templateId]: Math.max(0, (prev[templateId] || 0) + (isCurrentlyLiked ? 1 : -1))
      }));
      setLikedTemplates({ ...likedTemplates, [templateId]: isCurrentlyLiked });
    }
  };

  // Memoize filtered list
  const filteredTemplates = useMemo(() => {
    return templates.filter(t => {
      const matchesCategory = selectedCategory === 'All' || t.category === selectedCategory;
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch = 
        t.name.toLowerCase().includes(searchLower) ||
        t.description.toLowerCase().includes(searchLower) ||
        t.number.includes(searchQuery);
      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategory]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-[var(--neo-bg)] text-[var(--neo-text)] font-sans relative overflow-x-hidden transition-colors duration-200"
    >
      <div className="noise-overlay opacity-20 pointer-events-none absolute inset-0 mix-blend-overlay" />
      <Navbar />

      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 md:px-12 py-8 sm:py-16 relative z-10">

        {/* Header Title Section */}
        <header className="flex flex-col mb-10 sm:mb-14 pb-6 sm:pb-8 border-b border-zinc-200 dark:border-white/10">
          <h1 className="text-4xl sm:text-6xl md:text-8xl font-display font-black text-zinc-900 dark:text-white uppercase tracking-tighter leading-none">
            Select Your
          </h1>
          <h2
            className="text-3.5xl sm:text-5xl md:text-7xl font-display font-black uppercase tracking-tighter leading-none mt-1 text-transparent [-webkit-text-stroke:1.5px_rgba(0,0,0,0.3)] dark:[-webkit-text-stroke:1.5px_rgba(255,255,255,0.4)]"
          >
            Template.
          </h2>
          <p className="mt-4 text-base sm:text-xl text-zinc-600 dark:text-zinc-400 max-w-2xl font-medium">
            Choose a design that matches your professional identity. Instant preview and 1-click AI content setup.
          </p>
        </header>

        {/* Filter Bar & Search Container */}
        <section className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 mb-10">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 dark:text-zinc-500 group-focus-within:text-zinc-900 dark:group-focus-within:text-white transition-colors" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, style, or number..."
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white dark:bg-white/5 border border-zinc-200 dark:border-white/10 text-sm focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-500 focus:ring-2 focus:ring-zinc-500/20 transition-all text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 shadow-sm dark:shadow-none"
              aria-label="Search templates"
            />
          </div>

          {/* Category Filter Pills */}
          <nav 
            className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-2 lg:pb-0"
            aria-label="Filter templates by category"
          >
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 ${
                  selectedCategory === cat
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-black border-transparent shadow-md scale-105'
                    : 'bg-white dark:bg-white/5 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-white/10 hover:bg-zinc-100 dark:hover:bg-white/10 hover:border-zinc-300 dark:hover:border-white/20 hover:text-zinc-900 dark:hover:text-zinc-200 shadow-sm dark:shadow-none'
                }`}
                aria-pressed={selectedCategory === cat}
              >
                {cat}
              </button>
            ))}
          </nav>
        </section>

        {/* Templates Count Header */}
        <div className="flex items-center justify-between mb-6" aria-live="polite">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Showing {filteredTemplates.length} {filteredTemplates.length === 1 ? 'Template' : 'Templates'}
          </span>
        </div>

        {/* Templates Grid */}
        {filteredTemplates.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="py-20 text-center rounded-3xl p-8 border border-zinc-200 dark:border-white/10 bg-white dark:bg-white/5 shadow-sm"
          >
            <AlertCircle className="w-12 h-12 text-zinc-400 dark:text-zinc-500 mx-auto mb-4 opacity-70" />
            <h3 className="text-xl font-bold font-display text-zinc-900 dark:text-white mb-2">No Matching Templates</h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-sm mx-auto mb-6">
              No templates found matching "{searchQuery}". Try adjusting your filters or search term.
            </p>
            <Button
              onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
              variant="primary"
              className="mx-auto bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
            >
              Reset Filters
            </Button>
          </motion.div>
        ) : (
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
          >
            <AnimatePresence mode="popLayout">
              {filteredTemplates.map((template) => (
                <motion.div
                  key={template.id}
                  layout
                  variants={itemVariants}
                  className="flex flex-col h-full"
                >
                  <GlassCard
                    className="group flex flex-col justify-between p-6 sm:p-8 border border-zinc-200 dark:border-white/10 bg-white/90 dark:bg-white/5 hover:border-zinc-400 dark:hover:border-zinc-500 hover:bg-white dark:hover:bg-white/10 shadow-sm hover:shadow-lg dark:shadow-none transition-all duration-300 h-full relative rounded-3xl"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <span
                          className="text-5xl font-display font-black tracking-tighter leading-none transition-opacity opacity-40 dark:opacity-50 group-hover:opacity-100 text-transparent [-webkit-text-stroke:1px_rgba(0,0,0,0.25)] dark:[-webkit-text-stroke:1px_rgba(255,255,255,0.35)]"
                        >
                          {template.number}
                        </span>

                        {/* Category Badge */}
                        <span className="px-3 py-1 rounded-full bg-zinc-100 dark:bg-white/10 border border-zinc-200 dark:border-white/10 text-[10px] font-mono font-bold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider group-hover:bg-zinc-200 dark:group-hover:bg-white/20 transition-colors">
                          {template.category}
                        </span>
                      </div>

                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-2xl font-display font-bold text-zinc-900 dark:text-white transition-colors duration-300">
                          {template.name}
                        </h3>

                        {/* Like Button */}
                        <button
                          onClick={(e) => handleLike(template.id, e)}
                          disabled={isFetchingLikes}
                          aria-label={`${likedTemplates[template.id] ? 'Unlike' : 'Like'} ${template.name} template`}
                          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                            likedTemplates[template.id]
                              ? 'text-red-500 bg-red-500/10 hover:bg-red-500/20'
                              : 'text-zinc-400 dark:text-zinc-500 hover:text-red-500 hover:bg-red-500/10'
                          } ${isFetchingLikes ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          <motion.div whileTap={{ scale: 0.8 }}>
                            <Heart className={`w-4 h-4 transition-colors ${likedTemplates[template.id] ? 'fill-red-500 text-red-500' : ''}`} />
                          </motion.div>
                          <span className="text-xs font-bold tabular-nums">{likes[template.id] || 0}</span>
                        </button>
                      </div>
                      
                      <p className="text-zinc-600 dark:text-zinc-400 mb-8 text-sm leading-relaxed font-medium">
                        {template.description}
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 mt-auto pt-4 border-t border-zinc-200 dark:border-white/10">
                      <button
                        onClick={() => navigate(template.previewLink)}
                        aria-label={`Preview ${template.name}`}
                        className="flex-1 px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-white/15 bg-zinc-50 dark:bg-white/5 hover:bg-zinc-100 dark:hover:bg-white/10 text-zinc-800 dark:text-white text-xs font-semibold transition-all active:scale-95 cursor-pointer text-center flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
                      >
                        <Eye className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
                        Preview
                      </button>
                      <button
                        onClick={() => navigate(template.dataLink, { state: { templateId: template.id } })}
                        aria-label={`Use ${template.name} Template`}
                        className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200 text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer text-center flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-black"
                      >
                        <span>Use Template</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                      </button>
                    </div>
                  </GlassCard>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

      </main>
    </motion.div>
  );
};

export default ViewTemplates;