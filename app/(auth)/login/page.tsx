'use client'

import { supabase } from '@/lib/supabase/client'
import { useState } from 'react'

export default function LoginPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState('')

    const handleSignIn = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        })

        if (error) {
            setMessage(error.message)
        } else {
            // Redirect is handled by middleware or router push usually, 
            // but here we might just reload or let middleware handle protected route
            window.location.href = '/'
        }
        setLoading(false)
    }

    const handleSignUp = async () => {
        setLoading(true)
        // For demo, we might want to auto-confirm or use email link
        // But strictly following plan "email/password + magic link"
        const { error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                emailRedirectTo: `${location.origin}/auth/callback`,
            }
        })
        if (error) setMessage(error.message)
        else setMessage('Check your email for the confirmation link.')
        setLoading(false)
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-background-light dark:bg-background-dark">
            <div className="bg-surface-light dark:bg-surface-dark p-8 rounded-xl shadow-lg w-full max-w-md border border-slate-100 dark:border-slate-700">
                <h1 className="text-2xl font-bold mb-6 text-center text-foreground">Sign In</h1>
                {message && (
                    <div className="mb-4 p-3 bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-200 rounded-lg text-sm">
                        {message}
                    </div>
                )}
                <form onSubmit={handleSignIn} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Email</label>
                        <input
                            type="email"
                            className="w-full rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 p-2 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Password</label>
                        <input
                            type="password"
                            className="w-full rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 p-2 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-primary text-white py-2 rounded-lg hover:bg-primary-hover transition-colors disabled:opacity-50"
                    >
                        {loading ? 'Processing...' : 'Sign In'}
                    </button>
                    <button
                        type="button"
                        onClick={handleSignUp}
                        disabled={loading}
                        className="w-full text-slate-500 dark:text-slate-400 text-sm hover:text-primary transition-colors"
                    >
                        Don't have an account? Sign Up
                    </button>
                </form>
            </div>
        </div>
    );
}
