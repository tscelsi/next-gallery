import { adminRoute, signOut } from '../../../src/lib/adminAuth';

export default adminRoute(async (req, res) => {
    signOut(res);
    return res.status(200).json({ ok: true });
}, { requireSignIn: false });
