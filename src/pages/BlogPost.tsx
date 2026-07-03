import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Seo from '../components/Seo';
import blogData from '../data/blog.json';
import NotFound from './NotFound';

export default function BlogPost() {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/blogs?slug=${slug}`)
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error('Not found in DB');
      })
      .then((data) => {
        setPost(data);
        setLoading(false);
      })
      .catch((_err) => {
        // Fallback to static JSON file
        const staticPost = blogData.find((p) => p.slug === slug);
        setPost(staticPost || null);
        setLoading(false);
      });
  }, [slug]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ backgroundColor: '#FDF6E3' }}>
        <div className="text-[#8B6F5E] font-ui uppercase tracking-wider">Loading Article...</div>
      </div>
    );
  }

  if (!post) {
    return <NotFound />;
  }


  return (
    <div style={{ backgroundColor: '#FDF6E3', minHeight: '100vh' }}>
      <Seo
        title={`${post.title} — The Mango Seed Blog`}
        description={post.excerpt}
        path={`/blog/${post.slug}`}
      />

      {/* Hero Header */}
      <section className="relative overflow-hidden py-24 lg:py-32" style={{ backgroundColor: '#2C2417' }}>
        <div className="absolute inset-0 pointer-events-none opacity-5" style={{ backgroundImage: 'url(/mango-leaf.svg)', backgroundSize: '100px' }} />
        <div className="mx-auto px-6 lg:px-12 text-center" style={{ maxWidth: '800px' }}>
          <div className="flex items-center justify-center gap-3 font-ui text-[11px] font-semibold uppercase tracking-wider mb-4" style={{ color: '#D4A853' }}>
            <span>{post.date}</span>
            <span>&bull;</span>
            <span>By {post.author}</span>
            <span>&bull;</span>
            <span>{post.readTime}</span>
          </div>
          <h1 className="font-playfair text-display-md lg:text-display-lg font-bold mb-6 text-[#FDF6E3] leading-tight max-w-2xl mx-auto">
            {post.title}
          </h1>
          <div className="mt-4">
            <Link
              to="/blog"
              className="font-ui text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2"
              style={{ color: '#E8D5B7' }}
            >
              <span>&larr;</span> Back to Blog
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="section-lg">
        <article className="mx-auto px-6 lg:px-12" style={{ maxWidth: '720px' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6 font-body text-body-lg"
            style={{ color: '#2C2417' }}
          >
            {post.content.map((p: string, i: number) => (
              <p key={i} className="leading-relaxed text-[18px]">
                {p}
              </p>
            ))}
          </motion.div>

          <div className="mt-16 pt-8 border-t border-[#E8D5B7]/30 flex justify-between items-center">
            <Link
              to="/blog"
              className="font-ui text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 transition-transform duration-300 hover:-translate-x-1"
              style={{ color: '#D4A853' }}
            >
              <span>&larr;</span> Back to Blog
            </Link>
            <Link
              to="/preorder"
              className="font-ui text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 px-6 py-2.5 rounded-full"
              style={{ backgroundColor: '#D4A853', color: '#2C2417' }}
            >
              Pre-Order Book <span>&rarr;</span>
            </Link>
          </div>
        </article>
      </section>
    </div>
  );
}
