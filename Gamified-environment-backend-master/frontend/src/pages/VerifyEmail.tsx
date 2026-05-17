import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { CheckCircle2, XCircle, Loader2, Mail } from 'lucide-react';
import { Card } from '../components/Card';
import { motion } from 'framer-motion';

export const VerifyEmail: React.FC = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    const [status, setStatus] = useState<'loading' | 'success' | 'error' | 'no-token'>('loading');
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (!token) {
            setStatus('no-token');
            return;
        }
        api.verifyEmail(token)
            .then((data) => {
                setMessage(data.message || 'Email verified successfully!');
                setStatus('success');
            })
            .catch((err) => {
                setMessage(err.message || 'Verification failed. The link may be invalid or already used.');
                setStatus('error');
            });
    }, [token]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-mesh px-4">
            <motion.div
                className="w-full max-w-md"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
            >
                <Card className="p-8 text-center">
                    {status === 'loading' && (
                        <>
                            <Loader2 className="w-16 h-16 mx-auto text-primary animate-spin mb-4" />
                            <h2 className="text-2xl font-bold text-gray-800 mb-2">Verifying your email…</h2>
                            <p className="text-gray-500">Please wait a moment.</p>
                        </>
                    )}

                    {status === 'success' && (
                        <>
                            <CheckCircle2 className="w-16 h-16 mx-auto text-success mb-4" />
                            <h2 className="text-2xl font-bold text-gray-800 mb-2">Email Verified!</h2>
                            <p className="text-gray-600 mb-6">{message}</p>
                            <Link
                                to="/login"
                                className="inline-block bg-primary text-white font-bold px-6 py-3 rounded-xl hover:bg-primary-dark transition-colors"
                            >
                                Go to Login
                            </Link>
                        </>
                    )}

                    {status === 'error' && (
                        <>
                            <XCircle className="w-16 h-16 mx-auto text-danger mb-4" />
                            <h2 className="text-2xl font-bold text-gray-800 mb-2">Verification Failed</h2>
                            <p className="text-gray-600 mb-6">{message}</p>
                            <Link
                                to="/register"
                                className="inline-block bg-primary text-white font-bold px-6 py-3 rounded-xl hover:bg-primary-dark transition-colors"
                            >
                                Register Again
                            </Link>
                        </>
                    )}

                    {status === 'no-token' && (
                        <>
                            <Mail className="w-16 h-16 mx-auto text-accent mb-4" />
                            <h2 className="text-2xl font-bold text-gray-800 mb-2">Check Your Email</h2>
                            <p className="text-gray-600 mb-6">
                                A verification link has been sent to your email address. Click the link to activate your account.
                            </p>
                            <Link
                                to="/login"
                                className="inline-block bg-primary text-white font-bold px-6 py-3 rounded-xl hover:bg-primary-dark transition-colors"
                            >
                                Back to Login
                            </Link>
                        </>
                    )}
                </Card>
            </motion.div>
        </div>
    );
};
