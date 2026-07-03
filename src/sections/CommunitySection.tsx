import { motion } from 'framer-motion';
import { Users, BookOpen, MessageSquare, Award } from 'lucide-react';

const easeOutExpo = [0.16, 1, 0.3, 1] as [number, number, number, number];

const communityBenefits = [
  {
    icon: <Users className="w-6 h-6" style={{ color: '#D4A853' }} />,
    title: "The Seed Circle Forum",
    description: "Access our private reader discussion channels where we break down the 20 Core Laws of Life week by week."
  },
  {
    icon: <BookOpen className="w-6 h-6" style={{ color: '#D4A853' }} />,
    title: "Guided Reading Circles",
    description: "Follow structural guides exploring how to study the 100 books woven inside the chapters of Arjun's life."
  },
  {
    icon: <MessageSquare className="w-6 h-6" style={{ color: '#D4A853' }} />,
    title: "Author Q&A Events",
    description: "Join exclusive virtual live sessions with Dhruv Jain discussing the creation of The Mango Seed and lessons learned."
  },
  {
    icon: <Award className="w-6 h-6" style={{ color: '#D4A853' }} />,
    title: "Exclusive Launch Bonuses",
    description: "Receive worksheets, companion outlines, and audio chapter studies reserved exclusively for community members."
  }
];

export default function CommunitySection() {
  const handleScrollToNewsletter = () => {
    const el = document.getElementById('newsletter-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="section-xl" style={{ backgroundColor: '#2C2417' }}>
      <div className="mx-auto px-6 lg:px-12" style={{ maxWidth: '1200px' }}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Text Content */}
          <div className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, ease: easeOutExpo }}
            >
              <div className="flex items-center gap-3 mb-6">
                <span className="w-6 h-[2px]" style={{ backgroundColor: '#D4A853' }} />
                <span className="font-ui text-[11px] font-semibold uppercase tracking-[0.15em]" style={{ color: '#D4A853' }}>
                  READER COMMUNITY
                </span>
              </div>

              <h2
                className="font-playfair font-semibold text-display-md mb-6"
                style={{ color: '#FDF6E3' }}
              >
                Grow Together. Join the Circle.
              </h2>

              <p
                className="font-body text-base lg:text-lg mb-8"
                style={{ color: '#E8D5B7', lineHeight: 1.7 }}
              >
                Reading is a solo activity, but absorbing wisdom doesn't have to be. By joining The Seed Circle, you connect with a worldwide network of growth-minded readers exploring the 100 classics and applying Arjun's 20 Core Laws to their own lives.
              </p>

              <button
                onClick={handleScrollToNewsletter}
                className="inline-flex items-center gap-2 font-inter text-xs font-semibold uppercase tracking-[0.12em] px-8 py-4 rounded transition-all duration-300 hover:-translate-y-0.5"
                style={{
                  backgroundColor: '#D4A853',
                  color: '#2C2417',
                  boxShadow: '0 8px 32px rgba(212, 168, 83, 0.15)',
                }}
              >
                Join the Free Circle
              </button>
            </motion.div>
          </div>

          {/* Benefits Grid */}
          <div className="lg:col-span-7">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {communityBenefits.map((benefit, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.7, delay: index * 0.1, ease: easeOutExpo }}
                  className="rounded-lg p-6 border transition-all duration-300 hover:border-[#D4A853]/40"
                  style={{
                    backgroundColor: 'rgba(253, 246, 227, 0.03)',
                    borderColor: 'rgba(232, 213, 183, 0.12)',
                  }}
                >
                  <div className="mb-4">{benefit.icon}</div>
                  <h3
                    className="font-playfair text-xl font-semibold mb-2"
                    style={{ color: '#FDF6E3' }}
                  >
                    {benefit.title}
                  </h3>
                  <p
                    className="font-body text-sm leading-relaxed"
                    style={{ color: '#8B6F5E' }}
                  >
                    {benefit.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
