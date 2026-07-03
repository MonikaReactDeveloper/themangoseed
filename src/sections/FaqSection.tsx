import { motion } from 'framer-motion';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '../components/ui/accordion';

const easeOutExpo = [0.16, 1, 0.3, 1] as [number, number, number, number];

const faqs = [
  {
    question: "When is the launch date and how can I order?",
    answer: "The Mango Seed officially launches on July 13, 2026. You can pre-order your copy directly on this website, which automatically detects your region and routes you to Razorpay (in India) or Stripe (international). Pre-orders will also be available on Amazon worldwide close to launch day."
  },
  {
    question: "How are 100 classics woven into one story?",
    answer: "Instead of being a dry bibliography, Arjun's story is the container. When Arjun faces a business crisis, the principles of 'Atomic Habits' and 'Deep Work' form his actual response. When he faces personal loss, the philosophy of 'Man's Search for Meaning' is lived. You absorb these frameworks naturally through narrative context."
  },
  {
    question: "What editions/formats are available?",
    answer: "We offer four primary editions: E-Book (digital reading), Paperback (high-quality cream paper), Hardcover Collector's Edition (embossed gold foil cover), and Audiobook (professionally narrated sample included)."
  },
  {
    question: "How do I claim my pre-order bonuses?",
    answer: "When you pre-order through this website, your transaction is verified automatically, and your bonuses (including the Audiobook sample, Chapter 1 + 6 early access, and the curated Reading Guide) will be emailed directly to you immediately."
  },
  {
    question: "Is there international shipping?",
    answer: "Yes. International physical orders (Paperback & Hardcover) are handled and fulfilled via regional distributors and Amazon's global network, ensuring swift delivery and minimal shipping rates regardless of your location."
  }
];

export default function FaqSection() {
  return (
    <section className="section-xl" style={{ backgroundColor: '#FDF6E3' }}>
      <div className="mx-auto px-6 lg:px-12" style={{ maxWidth: '800px' }}>
        <motion.div
          className="text-center mb-14"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8, ease: easeOutExpo }}
        >
          <div className="flex items-center justify-center gap-3 mb-5">
            <span className="w-6 h-[2px]" style={{ backgroundColor: '#D4A853' }} />
            <span className="font-ui text-[11px] font-semibold uppercase tracking-[0.15em]" style={{ color: '#D4A853' }}>
              FAQ
            </span>
            <span className="w-6 h-[2px]" style={{ backgroundColor: '#D4A853' }} />
          </div>
          <h2
            className="font-playfair font-semibold"
            style={{
              fontSize: 'clamp(32px, 4vw, 52px)',
              lineHeight: 1.15,
              color: '#3A5233',
            }}
          >
            Frequently Asked Questions
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8, delay: 0.2, ease: easeOutExpo }}
        >
          <Accordion type="single" collapsible className="w-full space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem
                value={`item-${index}`}
                key={index}
                className="border rounded-lg px-6 py-1 transition-all duration-300"
                style={{
                  backgroundColor: '#F5ECD7',
                  borderColor: '#E8D5B7',
                }}
              >
                <AccordionTrigger
                  className="font-playfair text-[17px] md:text-[19px] font-medium py-4 text-[#3A5233] hover:no-underline"
                >
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent
                  className="font-body text-base leading-relaxed text-[#6B4C3B] pt-0 pb-5"
                >
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
}
