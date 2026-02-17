'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Lock } from 'lucide-react'
import { verifyPasscode } from '../actions'

export default function LoginPage() {
    const router = useRouter()
    const [passcode, setPasscode] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        try {
            const result = await verifyPasscode(passcode)

            if (result.success) {
                router.push('/')
                router.refresh()
            } else {
                setError('Invalid passcode. Please try again.')
            }
        } catch (err) {
            setError('An error occurred. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
            <Card className="w-full max-w-md shadow-xl">
                <CardHeader className="text-center">
                    <div className="mx-auto bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center mb-4">
                        <Lock className="h-6 w-6 text-blue-600" />
                    </div>
                    <CardTitle className="text-2xl">Security Check</CardTitle>
                    <CardDescription>
                        Please enter the access passcode to continue
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleLogin} className="space-y-4">
                        <div className="space-y-2">
                            <Input
                                type="password"
                                placeholder="Enter passcode"
                                value={passcode}
                                onChange={(e) => setPasscode(e.target.value)}
                                className="text-center text-lg tracking-widest"
                                autoFocus
                            />
                        </div>
                        {error && (
                            <p className="text-sm text-red-500 text-center font-medium">{error}</p>
                        )}
                        <Button
                            type="submit"
                            className="w-full bg-blue-600 hover:bg-blue-700"
                            disabled={loading || !passcode}
                        >
                            {loading ? 'Verifying...' : 'Unlock Access'}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
