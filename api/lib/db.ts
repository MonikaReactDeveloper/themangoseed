import { MongoClient } from 'mongodb';
import fs from 'fs';
import path from 'path';

// Seed blogs
const SEED_BLOGS = [
  {
    slug: "writing-the-mango-seed-journey",
    title: "Writing The Mango Seed: A Journey of Two Years",
    date: "June 15, 2026",
    author: "Dhruv Jain",
    readTime: "5 min read",
    excerpt: "How the idea for a novel weaving the wisdom of 100 books was born, and the challenges faced while writing Arjun's journey from a Rajasthan village to global insight.",
    content: [
      "The Mango Seed was born out of a simple question: How do we pass down the lessons that took us a lifetime to learn? I wanted to write something that wasn't just a list of rules, but a story that you could live inside. That is how Arjun's journey was created.",
      "Writing this book required reading, analyzing, and distilling over 100 classic self-development texts, philosophy journals, and histories. Every single chapter is designed to introduce the reader to 2 to 5 specific frameworks for living—without interrupting the flow of the story.",
      "We are officially releasing the book on July 13, 2026. Pre-orders are now live, and the reception has been overwhelming. I can't wait for you all to read Arjun's story and find your own lessons under the mango tree."
    ]
  },
  {
    slug: "laws-of-life-explained",
    title: "The 20 Core Laws of Life: A Sneak Preview",
    date: "June 20, 2026",
    author: "Dhruv Jain",
    readTime: "4 min read",
    excerpt: "A deep dive into why the book is structured around twenty laws, and how they provide actionable wisdom for navigating modern challenges.",
    content: [
      "Throughout the forty chapters of The Mango Seed, Arjun learns lessons that coalesce into twenty fundamental guidelines—what we call the Core Laws of Life. These are not rigid rules, but boundaries that keep our attention on what matters.",
      "For instance, Law 1: 'Silence is not the absence of sound. It is the presence of attention.' In a world full of notifications, attention is our most valuable currency. By cultivating deep listening, we unlock clarity that others miss.",
      "Another law we explore in Chapter 22 is option value: 'Money is optionality.' Having resources is not about spending; it's about the security and freedom to choose what deserves your time. We explore these concepts in detail through narrative rather than dry lectures."
    ]
  }
];

// Seed eBook Chapters
const SEED_CHAPTERS = [
  {
    id: "ch-1",
    number: 1,
    title: "The Shade of the Old Tree",
    content: [
      "The summer heat in Rajasthan is not merely a temperature; it is a weight. It presses down upon the earth, bleaching the stones and turning the air into a shimmering liquid haze. Under the wide canopy of the ancient mango tree, however, the world was different.",
      "Arjun lay on his back, eyes closed, listening to the dry wind rattle the leaves above. He was eighteen, full of questions he couldn't name, and restless with a feeling that his life was starting without him. His grandfather sat nearby, carving a piece of dry neem wood.",
      "“Grandfather,” Arjun asked, without opening his eyes. “Why do you sit under this tree every day? The house is cooler.”",
      "The old man did not stop his carving. The steady scrape of iron against wood was a comforting rhythm. “The house has walls, Arjun. Walls keep the heat out, but they also keep your mind in. Under this tree, you are part of the landscape. You see the horizon, and you feel the breath of the valley. Here, silence is not the absence of sound. It is the presence of attention.”",
      "That was Arjun's first lesson. In the weeks that followed, he would learn that attention is the key to understanding the world. To learn, one must first learn to listen—not just to the words of others, but to the silence between them."
    ]
  },
  {
    id: "ch-2",
    number: 2,
    title: "The Seeds of Choice",
    content: [
      "By mid-July, the monsoon had finally broken. The dry, cracked earth of the village absorbed the rain hungrily, releasing a rich, clay-like scent that filled the evening air.",
      "Arjun's grandfather held a single mango seed in his palm. It was fibrous, dry, and looked completely lifeless. “Everything you will ever build, Arjun, begins like this seed. It looks like nothing. It is small, hard, and silent. But inside it is the memory of every mango tree that came before, and the potential for a whole orchard.”",
      "“But how does it know how to grow?” Arjun asked, looking at the seed.",
      "“It does not know,” the grandfather smiled. “It responds to its environment. If you leave it on this stone table, it will rot. If you bury it in the sand without water, it will dry up. But if you plant it in rich soil, water it, and protect the shoot, it has no choice but to become what it is meant to be. Our choices are the soil. We do not control the seed of our destiny, but we control where we plant it.”",
      "Arjun took the seed from his grandfather's hand. It felt light, but his mind felt heavy with the realization of choice. Every action was a planting. Every day was a crop."
    ]
  },
  {
    id: "ch-3",
    number: 3,
    title: "The Law of Optionality",
    content: [
      "Years later, Arjun found himself in the bustling markets of Jaipur. The quiet village was far behind, and the noise of merchants, cars, and bargaining tourists was overwhelming.",
      "He was working for a spice merchant, saving every rupee he could. He lived in a tiny room, ate simple meals, and walked everywhere. His coworkers laughed at him. 'Why save so much if you never spend it?' they asked.",
      "Arjun remembered his grandfather's advice: 'Money is option value. It is optionality.' Having resources is not about buying things you do not need to impress people you do not like. It is about buy-in. It is the security that allows you to say no to a bad deal, and the freedom to say yes when the right tree is ready to plant.",
      "By keeping his expenses low, Arjun had purchased something far more valuable than clothes or cinema tickets: he had purchased his own time. He was free to study, free to walk away, and free to choose his next path."
    ]
  }
];

const SEED_COUPONS = [
  { code: "LAUNCH50", discountPercent: 50, active: true },
  { code: "SEED20", discountPercent: 20, active: true }
];

const SEED_BOOKS = [
  {
    id: "mango-seed-ebook",
    title: "The Mango Seed — E-Book",
    price: 349,
    coverUrl: "/book-cover-mockup.jpg",
    sampleUrl: "/sample.pdf",
    published: true
  }
];

const LOCAL_DB_PATH = path.join(process.cwd(), 'api', 'data', 'db.json');

interface Schema {
  blogs: any[];
  subscribers: any[];
  contacts: any[];
  users: any[];
  licenses: any[];
  chapters: any[];
  coupons: any[];
  orders: any[];
  books: any[];
  analytics: any[];
}

function getLocalData(): Schema {
  try {
    const dir = path.dirname(LOCAL_DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(LOCAL_DB_PATH)) {
      const initial: Schema = {
        blogs: SEED_BLOGS,
        subscribers: [],
        contacts: [],
        users: [],
        licenses: [],
        chapters: SEED_CHAPTERS,
        coupons: SEED_COUPONS,
        orders: [],
        books: SEED_BOOKS,
        analytics: []
      };
      fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }
    const content = fs.readFileSync(LOCAL_DB_PATH, 'utf-8');
    const parsed = JSON.parse(content);
    
    // Ensure all tables are populated locally
    if (!parsed.users) parsed.users = [];
    if (!parsed.licenses) parsed.licenses = [];
    if (!parsed.chapters) parsed.chapters = SEED_CHAPTERS;
    if (!parsed.coupons) parsed.coupons = SEED_COUPONS;
    if (!parsed.orders) parsed.orders = [];
    if (!parsed.books) parsed.books = SEED_BOOKS;
    if (!parsed.analytics) parsed.analytics = [];
    if (!parsed.contacts) parsed.contacts = [];
    return parsed;
  } catch (err) {
    console.error('Local DB Read Error:', err);
    return {
      blogs: SEED_BLOGS,
      subscribers: [],
      contacts: [],
      users: [],
      licenses: [],
      chapters: SEED_CHAPTERS,
      coupons: SEED_COUPONS,
      orders: [],
      books: SEED_BOOKS,
      analytics: []
    };
  }
}

function saveLocalData(data: Schema) {
  try {
    const dir = path.dirname(LOCAL_DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Local DB Write Error:', err);
  }
}

const MONGODB_URI = process.env.MONGODB_URI;
let cachedClient: MongoClient | null = null;

async function getMongoClient(): Promise<MongoClient> {
  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is not defined');
  }
  if (cachedClient) return cachedClient;
  
  const client = new MongoClient(MONGODB_URI);
  await client.connect();
  cachedClient = client;
  return client;
}

// Blogs
export async function getBlogs(): Promise<any[]> {
  if (MONGODB_URI) {
    try {
      const client = await getMongoClient();
      return await client.db().collection('blogs').find({}).toArray();
    } catch (err) {
      console.error(err);
    }
  }
  return getLocalData().blogs;
}

export async function getBlogBySlug(slug: string): Promise<any | null> {
  if (MONGODB_URI) {
    try {
      const client = await getMongoClient();
      return await client.db().collection('blogs').findOne({ slug });
    } catch (err) {}
  }
  return getLocalData().blogs.find(b => b.slug === slug) || null;
}

export async function saveBlog(blog: any): Promise<boolean> {
  if (MONGODB_URI) {
    try {
      const client = await getMongoClient();
      const col = client.db().collection('blogs');
      await col.updateOne({ slug: blog.slug }, { $set: blog }, { upsert: true });
      return true;
    } catch (err) {
      return false;
    }
  }
  const data = getLocalData();
  const idx = data.blogs.findIndex(b => b.slug === blog.slug);
  if (idx > -1) data.blogs[idx] = { ...data.blogs[idx], ...blog };
  else data.blogs.push(blog);
  saveLocalData(data);
  return true;
}

export async function deleteBlog(slug: string): Promise<boolean> {
  if (MONGODB_URI) {
    try {
      const client = await getMongoClient();
      await client.db().collection('blogs').deleteOne({ slug });
      return true;
    } catch (err) {
      return false;
    }
  }
  const data = getLocalData();
  data.blogs = data.blogs.filter(b => b.slug !== slug);
  saveLocalData(data);
  return true;
}

// Contacts/Subscribers
export async function getSubscribers(): Promise<any[]> {
  if (MONGODB_URI) {
    try {
      const client = await getMongoClient();
      return await client.db().collection('subscribers').find({}).toArray();
    } catch (err) {}
  }
  return getLocalData().subscribers;
}

export async function saveSubscriber(email: string, source: string): Promise<boolean> {
  const s = { email, source, createdAt: new Date().toISOString() };
  if (MONGODB_URI) {
    try {
      const client = await getMongoClient();
      await client.db().collection('subscribers').updateOne({ email }, { $set: s }, { upsert: true });
      return true;
    } catch (err) {
      return false;
    }
  }
  const data = getLocalData();
  if (!data.subscribers.some(sub => sub.email === email)) {
    data.subscribers.unshift(s);
    saveLocalData(data);
  }
  return true;
}

export async function getContacts(): Promise<any[]> {
  if (MONGODB_URI) {
    try {
      const client = await getMongoClient();
      return await client.db().collection('contacts').find({}).toArray();
    } catch (err) {}
  }
  return getLocalData().contacts;
}

export async function saveContact(name: string, email: string, message: string): Promise<boolean> {
  const c = { name, email, message, createdAt: new Date().toISOString() };
  if (MONGODB_URI) {
    try {
      const client = await getMongoClient();
      await client.db().collection('contacts').insertOne(c);
      return true;
    } catch (err) {
      return false;
    }
  }
  const data = getLocalData();
  data.contacts.unshift(c);
  saveLocalData(data);
  return true;
}

// Users (extended with device fingerprints and progress tracker)
export async function findUserByEmail(email: string): Promise<any | null> {
  if (MONGODB_URI) {
    try {
      const client = await getMongoClient();
      return await client.db().collection('users').findOne({ email: email.toLowerCase().trim() });
    } catch (err) {}
  }
  return getLocalData().users.find(u => u.email.toLowerCase().trim() === email.toLowerCase().trim()) || null;
}

export async function saveUser(user: any): Promise<boolean> {
  if (!user.progress) {
    user.progress = {
      chapterIndex: 0,
      paragraphIndex: 0,
      bookmarks: [],
      notes: [],
      highlights: [],
      history: []
    };
  }
  if (!user.devices) {
    user.devices = [];
  }
  if (MONGODB_URI) {
    try {
      const client = await getMongoClient();
      await client.db().collection('users').updateOne({ email: user.email }, { $set: user }, { upsert: true });
      return true;
    } catch (err) {
      return false;
    }
  }
  const data = getLocalData();
  const idx = data.users.findIndex(u => u.email.toLowerCase().trim() === user.email.toLowerCase().trim());
  if (idx > -1) data.users[idx] = { ...data.users[idx], ...user };
  else data.users.push(user);
  saveLocalData(data);
  return true;
}

// Licenses
export async function getLicensesForUser(email: string): Promise<any[]> {
  if (MONGODB_URI) {
    try {
      const client = await getMongoClient();
      return await client.db().collection('licenses').find({ email: email.toLowerCase().trim() }).toArray();
    } catch (err) {}
  }
  return getLocalData().licenses.filter(l => l.email.toLowerCase().trim() === email.toLowerCase().trim());
}

export async function saveLicense(license: any): Promise<boolean> {
  if (MONGODB_URI) {
    try {
      const client = await getMongoClient();
      await client.db().collection('licenses').insertOne(license);
      return true;
    } catch (err) {
      return false;
    }
  }
  const data = getLocalData();
  data.licenses.push(license);
  saveLocalData(data);
  return true;
}

// Chapters
export async function getChapters(): Promise<any[]> {
  if (MONGODB_URI) {
    try {
      const client = await getMongoClient();
      const chs = await client.db().collection('chapters').find({}).sort({ number: 1 }).toArray();
      if (chs.length === 0) {
        await client.db().collection('chapters').insertMany(SEED_CHAPTERS);
        return SEED_CHAPTERS;
      }
      return chs;
    } catch (err) {}
  }
  return getLocalData().chapters;
}

// Books Manager
export async function getBooks(): Promise<any[]> {
  if (MONGODB_URI) {
    try {
      const client = await getMongoClient();
      return await client.db().collection('books').find({}).toArray();
    } catch (err) {}
  }
  return getLocalData().books;
}

export async function saveBookDetails(book: any): Promise<boolean> {
  if (MONGODB_URI) {
    try {
      const client = await getMongoClient();
      await client.db().collection('books').updateOne({ id: book.id }, { $set: book }, { upsert: true });
      return true;
    } catch (err) {
      return false;
    }
  }
  const data = getLocalData();
  const idx = data.books.findIndex(b => b.id === book.id);
  if (idx > -1) data.books[idx] = { ...data.books[idx], ...book };
  else data.books.push(book);
  saveLocalData(data);
  return true;
}

// Coupons
export async function getCoupons(): Promise<any[]> {
  if (MONGODB_URI) {
    try {
      const client = await getMongoClient();
      return await client.db().collection('coupons').find({}).toArray();
    } catch (err) {}
  }
  return getLocalData().coupons;
}

export async function saveCoupon(coupon: any): Promise<boolean> {
  if (MONGODB_URI) {
    try {
      const client = await getMongoClient();
      await client.db().collection('coupons').updateOne({ code: coupon.code.toUpperCase() }, { $set: coupon }, { upsert: true });
      return true;
    } catch (err) {
      return false;
    }
  }
  const data = getLocalData();
  const idx = data.coupons.findIndex(c => c.code.toUpperCase() === coupon.code.toUpperCase());
  if (idx > -1) data.coupons[idx] = { ...data.coupons[idx], ...coupon };
  else data.coupons.push(coupon);
  saveLocalData(data);
  return true;
}

// Orders
export async function getOrders(): Promise<any[]> {
  if (MONGODB_URI) {
    try {
      const client = await getMongoClient();
      return await client.db().collection('orders').find({}).sort({ createdAt: -1 }).toArray();
    } catch (err) {}
  }
  return getLocalData().orders;
}

export async function saveOrder(order: any): Promise<boolean> {
  if (MONGODB_URI) {
    try {
      const client = await getMongoClient();
      await client.db().collection('orders').updateOne({ orderId: order.orderId }, { $set: order }, { upsert: true });
      return true;
    } catch (err) {
      return false;
    }
  }
  const data = getLocalData();
  const idx = data.orders.findIndex(o => o.orderId === order.orderId);
  if (idx > -1) data.orders[idx] = { ...data.orders[idx], ...order };
  else data.orders.push(order);
  saveLocalData(data);
  return true;
}

// Analytics Logs
export async function getAnalyticsLogs(): Promise<any[]> {
  if (MONGODB_URI) {
    try {
      const client = await getMongoClient();
      return await client.db().collection('analytics').find({}).toArray();
    } catch (err) {}
  }
  return getLocalData().analytics;
}

export async function saveAnalyticsLog(log: any): Promise<boolean> {
  if (MONGODB_URI) {
    try {
      const client = await getMongoClient();
      await client.db().collection('analytics').insertOne(log);
      return true;
    } catch (err) {
      return false;
    }
  }
  const data = getLocalData();
  data.analytics.push(log);
  saveLocalData(data);
  return true;
}
