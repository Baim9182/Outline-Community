const E=require('./_env');
module.exports=(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 if(req.query&&req.query.check){const o=process.env;return res.json({url:!!E.S,anon:!!E.A,service:!!E.K,groq:!!E.pick('GROQ_API_KEY'),gemini:!!E.pick('GEMINI_API_KEY'),openrouter:!!E.pick('OPENROUTER_API_KEY'),openai:!!E.pick('OPENAI_API_KEY'),discord:!!E.pick('DISCORD_WEBHOOK_URL')})}
 res.setHeader('Content-Type','application/javascript; charset=utf-8');
 res.end('(function(){var c=window.CFG=window.CFG||{};var n='+JSON.stringify({url:E.S,anon:E.A})+';if(n.url)c.url=n.url;if(n.anon)c.anon=n.anon})();');
};
