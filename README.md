# CreativeFlow AI

An AI-powered creative application for generating and editing images through natural-language prompts.

## Version 1 – What We're Shipping

- Chat-based creative interface.
- Text-to-image generation using fal models.
- Upload images for AI-powered editing.
- Display generated images directly in the chat.
- Loading indicators during generation.
- Start a new creative session.

## Version 2 – Future Improvements

- Conversational follow-up questions.
- Persistent conversation history.
- Video generation when supported API access is available.
- Multiple model selection.
- Saved creative workflows.
- User authentication and collaboration.

## Tech Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- fal JavaScript Client (`@fal-ai/client`)

## Supported Models

### Image Generation
- `fal-ai/flux/schnell`
- `fal-ai/flux/dev`
- `google/nano-banana-2.1`
- `openai/gpt-image-2`

### Image Editing
- `google/nano-banana-2.1/edit`
- `openai/gpt-image-2/edit`

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/sadiyariyazkhan/CreativeFlow-AI.git
cd CreativeFlow-AI
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root:

```env
FAL_KEY=your_fal_api_key
```

Never commit your API key or share it publicly.

### 4. Run the development server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## How to Use

1. Open CreativeFlow AI.
2. Enter an image-generation prompt.
3. Click Send.
4. Wait for the generated image.
5. To edit an existing image, upload it and describe the changes you want.

## Project Structure

```text
creativeflow-ai/
├── app/
│   ├── api/
│   │   ├── chat/
│   │   │   └── route.ts
│   │   └── fal/
│   │       └── proxy/
│   │           └── route.ts
│   ├── page.tsx
│   └── ...
├── client.ts
├── .gitignore
├── package.json
└── README.md
```

## Security

The fal API key is stored in a server-side environment variable. The `.env.local` file is excluded from Git.

## Project Goal

CreativeFlow AI aims to make AI-powered visual creation accessible through a simple conversational interface.