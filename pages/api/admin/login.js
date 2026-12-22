import { adminRoute, checkPassword, signIn } from '../../../src/lib/adminAuth';

export default adminRoute(async (req, res) => {
    const result = await checkPassword(req, req.body?.password);
    if (result === 'blocked') return res.status(429).json({ error: 'Too many tries. Please wait 15 minutes and try again.' });
    if (result === 'wrong') return res.status(401).json({ error: 'That password is not right. Please try again.' });
    signIn(res);
    return res.status(200).json({ ok: true });
}, { requireSignIn: false });
