# CreativeFlow AI – Product Engineering Assignment

**Project:** CreativeFlow AI  
**Role:** Product Engineering Intern Assignment – GoStudio.ai

## 1. Problem I Focused On

Creating professional visuals with AI can involve switching between different tools and understanding complex prompts. I wanted to make this process simpler through a conversational interface where users can describe what they want and generate or edit images.

## 2. Version 1 – What I Built

I developed CreativeFlow AI, a web-based creative application with the following features:

- **Conversational interface:** Users can enter natural-language prompts through a chat interface.
- **Image generation:** Generate images from text prompts using supported fal AI models.
- **Image editing:** Upload an existing image and describe the changes needed.
- **Image previews:** Display generated results directly in the conversation.
- **New Creation:** Start a fresh creative session.
- **Loading feedback:** Show users that an image-generation task is in progress.

## 3. Technology Stack

- Next.js and React
- TypeScript
- Tailwind CSS
- fal JavaScript Client (`@fal-ai/client`)
- fal image-generation and editing models

The current working prototype uses direct fal model calls through `fal.subscribe()`. Integration with the separate fal Agent SDK workflow remains to be completed and verified.

## 4. Version 2 – What I Would Build Next

1. **Conversational agent:** Ask clarifying questions and guide users through creative tasks.
2. **Conversation history:** Save and reopen previous conversations and generated images.
3. **Video generation:** Add video creation when suitable model access is available.
4. **Model selection:** Let users choose between supported image-generation models.
5. **Saved creative workflows:** Allow users to reuse frequently used creative prompts.
6. **User authentication:** Provide individual accounts and saved projects.

## 5. Product Decisions and Trade-offs

I prioritised the core user journey: enter a prompt, generate an image, upload an image, and edit it. I kept the first version focused on image workflows because the provided API access does not include video models.

Rather than spending the available development time on many secondary features, I focused on making the core generation and editing experience work.

## 6. What I Learned

Through this project, I gained practical experience integrating AI model APIs into a full-stack application, handling image uploads, managing server-side API credentials, building an interactive chat interface, and making product decisions based on available time and technical constraints.

**GitHub Repository:** https://github.com/sadiyariyazkhan/CreativeFlow-AI