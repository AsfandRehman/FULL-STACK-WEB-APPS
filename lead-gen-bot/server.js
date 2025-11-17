const express = require("express")
const axios = require('axios');
const cheerio = require('cheerio');
const pLimit = require('p-limit').default;

const RobotsParser = require('robots-parser');

var START = 'https://dreamdigital.agency/';
const MAX_DEPTH = 2;
const CONCURRENCY = 5;
const USER_AGENT = 'MyCrawlerBot (+mailto:you@domain.com)';

const limit = pLimit(CONCURRENCY);
const visited = new Set();
const foundEmails = new Set();
const queue = [];

async function canCrawl(url) {
  try {
    const robotsUrl = new URL('/robots.txt', url).toString();
    const resp = await axios.get(robotsUrl, { headers: { 'User-Agent': USER_AGENT }});
    const robots = RobotsParser(robotsUrl, resp.data);
    return robots.isAllowed(url, USER_AGENT);
  } catch (e) {
    return true; // if robots fails, be conservative or allow depending on your policy
  }
}

async function crawlPage(item) {
  const { url, depth } = item;
  if (visited.has(url) || depth > MAX_DEPTH) return;
  visited.add(url);
  try {
    if (!await canCrawl(url)) {
      console.log('robots disallow', url); return;
    }
    const res = await axios.get(url, { headers: { 'User-Agent': USER_AGENT }, timeout: 10000 });
    const html = res.data;
    const $ = cheerio.load(html);

    // extract mailto
    $('a[href^="mailto:"]').each((i, el) => {
      const email = $(el).attr('href').replace(/^mailto:/i, '').split('?')[0].trim();
      if (email) foundEmails.add(email);
    });

    // extract inline emails
    const bodyText = $('body').text();
    const emailRegex = /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g;
    const matches = bodyText.match(emailRegex) || [];
    matches.forEach(e => foundEmails.add(e));

    // enqueue internal links
    const baseHost = new URL(START).host;
    $('a[href]').each((i, el) => {
      const href = $(el).attr('href');
      try {
        const abs = new URL(href, url).toString();
        if (new URL(abs).host === baseHost && !visited.has(abs)) {
          queue.push({ url: abs, depth: depth + 1 });
        }
      } catch(e){}
    });

    console.log('crawled', url, 'found:', matches.length, 'emails:', foundEmails.size);

  } catch (e) {
    console.error('err fetching', url, e.message);
  }
}

const crawl = async () => {
  while (queue.length > 0) {
    const batch = queue.splice(0, CONCURRENCY);
    await Promise.all(batch.map(item => limit(() => crawlPage(item))));
  }
  console.log('Done. Emails found:');
  
  return Array.from(foundEmails);
};


const app = express()
 
app.get("/", async (req, res)=>{
    console.log(req.query.query)

    START = req.query.query;


    visited.clear();
    foundEmails.clear();
    queue.length = 0;


    queue.push({ url: START, depth: 0 })
    const timeoutPromise = new Promise(resolve => {
        setTimeout(() => {
            console.log("⏰ Timeout reached — returning what we have so far");
            resolve(Array.from(foundEmails));
      }, 6000); 
    });


    const emails = await Promise.race([crawl(), timeoutPromise]);


    res.json({ emails });

})



app.listen(8934, ()=>{
    console.log("Server listening on port 8934...")
})