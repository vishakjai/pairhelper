'use server'

import { cookies } from 'next/headers'

export async function verifyPasscode(inputPasscode: string) {
    const correctPasscode = process.env.APP_PASSCODE

    if (!correctPasscode) {
        console.error('APP_PASSCODE is not set in environment variables')
        return { success: false, error: 'Configuration Error' }
    }

    if (inputPasscode === correctPasscode) {
        // Set a cookie that expires in 1 day
        const cookieStore = await cookies()
        cookieStore.set('auth_token', 'valid', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 60 * 60 * 24, // 1 day
            path: '/',
        })
        return { success: true }
    }

    return { success: false }
}
