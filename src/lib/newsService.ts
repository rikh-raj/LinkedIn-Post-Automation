import axios from 'axios'

interface NewsArticle {
  title: string
  description: string
  url: string
  publishedAt: string
  source: {
    name: string
  }
}

interface NewsApiResponse {
  articles: NewsArticle[]
}

export async function fetchTechNews(): Promise<NewsArticle[]> {
  const apiKey = process.env.NEWS_API_KEY
  
  if (!apiKey) {
    console.warn('NEWS_API_KEY not set, using mock data')
    return getMockNews()
  }

  try {
    // Fetch AI news
    const aiResponse = await axios.get<NewsApiResponse>(
      `https://newsapi.org/v2/everything?q=artificial intelligence OR AI&sortBy=publishedAt&language=en&pageSize=5`,
      {
        headers: { 'X-API-Key': apiKey }
      }
    )

    // Fetch Automation news
    const automationResponse = await axios.get<NewsApiResponse>(
      `https://newsapi.org/v2/everything?q=automation OR robotics&sortBy=publishedAt&language=en&pageSize=5`,
      {
        headers: { 'X-API-Key': apiKey }
      }
    )

    // Fetch CEO/Tech company news
    const ceoResponse = await axios.get<NewsApiResponse>(
      `https://newsapi.org/v2/everything?q=CEO tech OR tech executive&sortBy=publishedAt&language=en&pageSize=5`,
      {
        headers: { 'X-API-Key': apiKey }
      }
    )

    const allArticles: (NewsArticle & { category: string })[] = [
      ...aiResponse.data.articles.map(a => ({ ...a, category: 'AI' })),
      ...automationResponse.data.articles.map(a => ({ ...a, category: 'Automation' })),
      ...ceoResponse.data.articles.map(a => ({ ...a, category: 'CEO' }))
    ]

    // Remove duplicates based on URL
    const uniqueArticles = Array.from(
      new Map(allArticles.map(article => [article.url, article])).values()
    )

    return uniqueArticles.slice(0, 10) // Return top 10 articles
  } catch (error) {
    console.error('Error fetching news:', error)
    return getMockNews()
  }
}

function getMockNews(): NewsArticle[] {
  return [
    {
      title: 'AI Breakthrough: New Model Achieves Human-Level Performance',
      description: 'Researchers announce a new AI model that demonstrates remarkable capabilities in natural language understanding.',
      url: 'https://example.com/ai-breakthrough',
      publishedAt: new Date().toISOString(),
      source: { name: 'Tech News' },
      category: 'AI'
    } as NewsArticle & { category: string },
    {
      title: 'Automation Revolutionizes Manufacturing Industry',
      description: 'New robotic systems are transforming production lines with unprecedented efficiency.',
      url: 'https://example.com/automation',
      publishedAt: new Date().toISOString(),
      source: { name: 'Industry Weekly' },
      category: 'Automation'
    } as NewsArticle & { category: string },
    {
      title: 'Tech CEO Announces Major Strategic Shift',
      description: 'Leading technology company CEO reveals new direction for the coming year.',
      url: 'https://example.com/ceo-update',
      publishedAt: new Date().toISOString(),
      source: { name: 'Business Today' },
      category: 'CEO'
    } as NewsArticle & { category: string }
  ]
}

