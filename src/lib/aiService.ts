import axios from 'axios'

/**
 * Reformats news content for LinkedIn using Hugging Face's free inference API
 */
export async function reformatForLinkedIn(title: string, description: string, category: string): Promise<string> {
  const apiKey = process.env.HUGGINGFACE_API_KEY

  const prompt = `Transform this tech news into an engaging LinkedIn post (max 300 words). Make it professional, add relevant hashtags, and include a call-to-action:

Title: ${title}
Description: ${description}
Category: ${category}

Requirements:
- Professional tone
- Engaging hook
- Key insights highlighted
- 3-5 relevant hashtags
- Call-to-action at the end
- No markdown formatting
- Maximum 300 words`

  try {
    if (apiKey) {
      // Use Hugging Face's free inference API - try multiple models for reliability
      const models = [
        'mistralai/Mistral-7B-Instruct-v0.2',
        'meta-llama/Llama-2-7b-chat-hf',
        'HuggingFaceH4/zephyr-7b-beta'
      ]

      for (const model of models) {
        try {
          const response = await axios.post(
            `https://api-inference.huggingface.co/models/${model}`,
            {
              inputs: prompt,
              parameters: {
                max_new_tokens: 400,
                temperature: 0.7,
                return_full_text: false
              }
            },
            {
              headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
              },
              timeout: 30000 // 30 second timeout
            }
          )

          if (response.data && response.data[0] && response.data[0].generated_text) {
            return cleanGeneratedText(response.data[0].generated_text)
          }
        } catch (modelError) {
          console.log(`Model ${model} failed, trying next...`)
          continue
        }
      }
    }

    // Fallback: Simple formatting if API fails or not configured
    return formatFallback(title, description, category)
  } catch (error: any) {
    console.error('Error with AI service:', error?.response?.data || error.message)
    // Fallback to simple formatting
    return formatFallback(title, description, category)
  }
}

function cleanGeneratedText(text: string): string {
  // Remove any prompt remnants and clean up
  return text
    .replace(/Title:.*?Description:.*?Category:.*?Requirements:.*?/s, '')
    .trim()
    .substring(0, 3000) // LinkedIn post limit
}

function formatFallback(title: string, description: string, category: string): string {
  const hashtags = getHashtagsForCategory(category)
  
  return `🚀 ${title}

${description}

This development in ${category} highlights the rapid pace of innovation in our industry. What are your thoughts on this?

${hashtags}

#TechNews #Innovation`
}

function getHashtagsForCategory(category: string): string {
  const hashtagMap: Record<string, string> = {
    'AI': '#ArtificialIntelligence #AI #MachineLearning #TechInnovation',
    'Automation': '#Automation #Robotics #TechInnovation #FutureOfWork',
    'CEO': '#Leadership #TechIndustry #BusinessStrategy #Innovation'
  }
  
  return hashtagMap[category] || '#TechNews #Innovation'
}

