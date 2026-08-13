import React from 'react';
import { BookOpen, Database, Server, Code, ShieldCheck, Cpu, Layers, Sparkles } from 'lucide-react';
import { Header } from '../components/Header';

export const MernGuidePage = () => {
  const sections = [
    {
      title: '1. MongoDB & Mongoose ODM Architecture',
      icon: Database,
      color: 'var(--accent-emerald)',
      points: [
        {
          heading: 'Schema Definition & Models',
          code: `const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  roleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Role' }
}, { timestamps: true });`,
          explanation: 'Mongoose schemas define the structure of documents in a collection, data types, validation rules, default values, and index specifications.'
        },
        {
          heading: 'Populate & Cross-Collection References',
          code: `const users = await User.find().populate({
  path: 'roleId',
  populate: { path: 'permissionIds' }
});`,
          explanation: 'Nested populate performs joined data lookup across User -> Role -> Permission collections dynamically.'
        },
        {
          heading: 'Aggregation Pipelines ($match, $group, $lookup)',
          code: `const categorySales = await Order.aggregate([
  { $unwind: '$items' },
  { $lookup: { from: 'products', localField: 'items.productId', foreignField: '_id', as: 'product' } },
  { $group: { _id: '$product.brand', totalRevenue: { $sum: '$items.total' } } }
]);`,
          explanation: 'Aggregation pipelines compute real-time metrics natively inside MongoDB without pulling raw records to Node.js memory.'
        }
      ]
    },
    {
      title: '2. Express.js & Node.js Backend REST API',
      icon: Server,
      color: 'var(--accent-cyan)',
      points: [
        {
          heading: 'MVC Architecture Pattern',
          code: `// Express Route Definition
router.post('/orders', protect, checkPermission('CREATE_ORDER'), orderController.createOrder);`,
          explanation: 'Separates routing definitions, middleware validation logic, and controller business execution.'
        },
        {
          heading: 'JWT Authentication Middleware',
          code: `const protect = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  req.user = await User.findById(decoded.id);
  next();
};`,
          explanation: 'Verifies signed Bearer tokens on incoming HTTP requests and attaches current user profile to req.user.'
        },
        {
          heading: 'Role-Based Access Control (RBAC)',
          code: `const checkPermission = (perm) => (req, res, next) => {
  if (req.user.roleId.name === 'ADMIN') return next();
  const has = req.user.roleId.permissionIds.some(p => p.name === perm);
  if (!has) return res.status(403).json({ message: 'Forbidden' });
  next();
};`,
          explanation: 'Enforces fine-grained permission rules before allowing controller execution.'
        }
      ]
    },
    {
      title: '3. React 19 + Vite Frontend SPA Architecture',
      icon: Code,
      color: 'var(--primary)',
      points: [
        {
          heading: 'React Context API State Management',
          code: `const AuthContext = createContext();
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const login = async (email, pass) => { ... };
  return <AuthContext.Provider value={{ user, login }}>{children}</AuthContext.Provider>;
};`,
          explanation: 'Global state provider avoiding prop drilling for user authentication, token storage, and theme.'
        },
        {
          heading: 'Protected Route Guards',
          code: `const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return children;
};`,
          explanation: 'Guards React Router routes from unauthenticated navigation.'
        }
      ]
    }
  ];

  return (
    <div>
      <Header />

      <div className="page-container">
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <BookOpen size={28} style={{ color: 'var(--accent-cyan)' }} />
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'white' }}>Comprehensive MERN Concepts Guide</h1>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.925rem' }}>
            Reference documentation covering all MongoDB, Express, React, and Node patterns implemented in this codebase.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {sections.map((section, idx) => {
            const SectionIcon = section.icon;
            return (
              <div key={idx} className="glass-card">
                <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'white', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ padding: '0.5rem', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.05)', color: section.color }}>
                    <SectionIcon size={22} />
                  </div>
                  {section.title}
                </h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {section.points.map((pt, pIdx) => (
                    <div key={pIdx} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '1.25rem' }}>
                      <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--accent-cyan)', marginBottom: '0.5rem' }}>{pt.heading}</h3>
                      <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.85rem', lineHeight: 1.6 }}>{pt.explanation}</p>
                      <div className="code-snippet">{pt.code}</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
};
