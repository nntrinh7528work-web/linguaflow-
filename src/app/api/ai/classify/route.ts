import { NextRequest, NextResponse } from 'next/server';
import { classifyJLPT, classifyCEFR } from '@/lib/ai/classifyLevel';

export async function POST(req: NextRequest) {
    try {
        const { content, type, language, context } = await req.json();

        if (!content || !type || !language) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        let result;
        if (language === 'japanese') {
            result = await classifyJLPT(content, type, context);
        } else {
            result = await classifyCEFR(content, type, context);
        }

        return NextResponse.json(result);
    } catch (error: any) {
        console.error('AI Classification error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
