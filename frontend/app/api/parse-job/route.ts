import { NextResponse } from 'next/server'

export async function POST(request: Request) {
    try {
        const body = await request.json()
        const { jobDivaId } = body

        // Call the FastAPI backend
        const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:7000'
        const response = await fetch(`${backendUrl}/parse-job`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': process.env.APP_PASSCODE || '',
            },
            body: JSON.stringify({ jobDivaId })
        })

        if (!response.ok) {
            const errorData = await response.json()
            return NextResponse.json(
                { error: errorData.detail || 'Failed to fetch job from JobDiva' },
                { status: response.status }
            )
        }

        const data = await response.json()
        return NextResponse.json(data)
    } catch (error: any) {
        console.error('Error calling backend:', error)
        return NextResponse.json(
            { error: error.message || 'Failed to connect to backend' },
            { status: 500 }
        )
    }
}
