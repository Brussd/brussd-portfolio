/* brussd: shared behaviour. Each block runs only if its markup is on the page. */
(function () {
  'use strict';

  /* Buttons that point at a home section (/ work, / about) link to the plain home page.
     From another page, remember the section, then scroll to it once the home page has loaded. */
  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[data-go]');
    if (!link || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    if (document.getElementById(link.getAttribute('data-go'))) return;
    try { sessionStorage.setItem('brussd-go', link.getAttribute('data-go')); } catch (err) {}
  });
  window.addEventListener('load', function () {
    var id = null;
    try { id = sessionStorage.getItem('brussd-go'); sessionStorage.removeItem('brussd-go'); } catch (err) {}
    var target = id && id !== 'top' && document.getElementById(id);
    if (target) target.scrollIntoView({ behavior: 'auto' });
  });

  /* Arriving from another page on /#work or /#about: the browser has already jumped to the section,
     so drop the #hash from the address bar once the page has loaded. */
  window.addEventListener('load', function () {
    var id = location.hash.slice(1);
    if (id && document.getElementById(id) && window.history.replaceState) {
      window.history.replaceState(null, '', location.pathname + location.search);
    }
  });

  /* Clean address bar: drop .html from old or autocompleted links (live site only). */
  if (/\.html$/.test(location.pathname) && !/^(localhost|127\.|\[::1\])/.test(location.hostname) && window.history.replaceState) {
    window.history.replaceState(null, '', location.pathname.replace(/index\.html$/, '').replace(/\.html$/, '') + location.search + location.hash);
  }

  /* ---------- Home: Hot / Warm / Cold ---------- */
  var tiers = document.querySelectorAll('.tier-btn');
  tiers.forEach(function (btn) {
    btn.addEventListener('click', function () {
      tiers.forEach(function (other) {
        other.setAttribute('aria-pressed', String(other === btn));
      });
    });
  });

  /* ---------- Home: ask:// search ---------- */
  var SEARCH_INDEX = [
    {"title":"Learn more about brussd","tag":"About","action":"chat","blurb":"Ask a question and get the short answer, with photos from the field.","words":"about brussd who background experience real estate agent isabela bio ask question land acquisition"},
    {"title":"Form Lead Scoring","tag":"Automation","href":"#projects","blurb":"Tags and scores every form lead Hot, Warm or Cold, then confirms by SMS and email.","words":"speed-to-lead qualification form sms email alert tier case study real estate"},
    {"title":"Email Outreach Sequence","tag":"Automation","href":"#work","blurb":"Sends a five-email sequence and stops when a lead replies or books.","words":"email outreach campaign cold sequence follow-up reply unsubscribe pipeline b2b"},
    {"title":"Buyer & Seller Lead Capture","tag":"Automation","href":"#work","blurb":"Routes buyers and sellers into the right follow-up.","words":"buyer seller routing lead capture real estate"},
    {"title":"Email Segmentation","tag":"Automation","href":"#work","blurb":"Sorts imported leads by type and sends each the right email.","words":"email segmentation campaign lead type tag filter import csv excel"},
    {"title":"Show, No-Show & Cancel Handling","tag":"Automation","href":"#work","blurb":"Each appointment outcome triggers its own follow-up.","words":"appointment status no-show cancel rebook"},
    {"title":"Under Contract Checklist","tag":"Automation","href":"#work","blurb":"Keeps the client informed and the agent on track until closing.","words":"under contract checklist closing client agent real estate follow-up"},
    {"title":"Qualify by Company Size & Need","tag":"B2B","href":"#work","blurb":"Sorts every inquiry by company size and need.","words":"b2b qualification lead scoring sales team company"},
    {"title":"Discovery Call Booking & Reminders","tag":"B2B","href":"#work","blurb":"Books and confirms discovery calls with reminders.","words":"b2b booking discovery call calendar reminders"},
    {"title":"Proposal & Contract Follow-Up","tag":"B2B","href":"#work","blurb":"Timed follow-ups that keep proposals moving.","words":"b2b proposal contract follow-up sequence"},
    {"title":"Client Onboarding","tag":"B2B","href":"#work","blurb":"Moves a won deal straight into onboarding.","words":"b2b onboarding client won welcome intake"},
    {"title":"B2B case study","tag":"B2B","href":"#projects","blurb":"A B2B client build and its result.","words":"b2b case study client result insurance consulting agency"},
    {"title":"Who I build for","tag":"Info","href":"#about","blurb":"Real estate agents, teams and brokerages, and B2B firms.","words":"audience industry real estate b2b consultants agencies brokerages solo agents teams"},
    {"title":"Client projects","tag":"Project","href":"#projects","blurb":"Two client builds, with the problem, the build and the result.","words":"projects case study client result overview slides real estate b2b"},
    {"title":"Pricing","tag":"Info","href":"#book","blurb":"Shared on the free audit call.","words":"pricing price cost package packages fee"},
    {"title":"Free lead-process audit","tag":"Service","href":"#book","blurb":"A free 30-minute call to find where your leads slip.","words":"audit book call contact free"},
    {"title":"Frequently asked questions","tag":"Info","href":"#book","blurb":"Tools, getting started and what makes brussd different.","words":"faq questions tools gohighlevel start"},
    {"title":"Pipeline restoration","tag":"service","href":"#about","blurb":"Rebuild your stages so every lead is tracked from first contact to booked call.","words":"pipeline stages tracking lead first contact booked call rebuild restore","group":"what"},
    {"title":"CRM organization","tag":"service","href":"#about","blurb":"Tidy fields, tags and ownership so your team knows who to contact and why.","words":"crm organize organise fields tags ownership owner tidy","group":"what"},
    {"title":"Data clean-up","tag":"service","href":"#about","blurb":"Remove duplicates, fill gaps and fix messy records.","words":"data cleanup clean duplicates duplicate records messy gaps","group":"what"},
    {"title":"Task automation","tag":"service","href":"#about","blurb":"Replies, follow-ups and alerts that run on their own, so nothing sits untouched.","words":"task automation automate replies follow-up alerts hands-off","group":"what"},
    {"title":"CRM migration","tag":"service","href":"#about","blurb":"Move from spreadsheets or another CRM into GoHighLevel, with clean data from day one.","words":"crm migration migrate move import spreadsheet gohighlevel switch","group":"what"},
    {"title":"Business dashboards","tag":"service","href":"#about","blurb":"See leads, replies and bookings in one place.","words":"dashboard dashboards reporting report leads replies bookings metrics","group":"what"},
    {"title":"Database reactivation","tag":"service","href":"#about","blurb":"Re-engage old leads with a short follow-up sequence.","words":"database reactivation reengage re-engage old leads dormant sequence","group":"what"},
    {"title":"Websites and landing pages","tag":"service","href":"#about","blurb":"Simple websites, landing pages and forms that send leads straight into your CRM.","words":"website websites landing page pages site sites form forms web design crm","group":"what"},
    {"title":"And more","tag":"ask","href":"#book","blurb":"Something else slipping? Tell me on a free audit.","words":"more other something else slipping free audit book call","group":"what"}
  ];

  /* Pre-written answers, taken only from knowledge base.md. No server, no API. */
  var MAIL = 'contact.brussd@gmail.com';
  var AUDIT = { label: 'Book a free audit →', href: 'https://calendly.com/contact-brussd/free-lead-audit', external: true };
  var INTRO = 'brussd has 3+ years of experience as a real estate agent, handling leads from first inquiry to closing. He is an automation and web designer from Isabela, Philippines (full name Ebberussd Bansuan), and builds lead systems and websites for real estate and B2B teams. He works independently, with direct communication, and is open for new clients.';
  var PHOTOS = {
    land: {
      dir: 'land',
      note: 'Land acquisition site visits and meetings. Faces are blurred for privacy.',
      items: [
        ['site-visit-group', 'A group photo at a land site with a house behind, faces blurred'],
        ['signing-table', 'A group around a table holding signed papers, faces blurred'],
        ['field-walk', 'A group on a dirt path through a green field, faces blurred'],
        ['drone-survey-site', 'A group on open land with vehicles and a drone controller, faces blurred'],
        ['surveyor-office-plan', 'Holding a survey plan in a surveyor\u2019s office, faces blurred'],
        ['client-meeting-plan', 'A table meeting with a land plan spread out, faces blurred']
      ]
    },
    designs: {
      dir: 'designs',
      note: 'A few of the graphic designs brussd has made.',
      items: [
        ['seller-tip', 'Social post design: a seller tip on de-cluttering, black marble beside a white card and a vase'],
        ['real-estate-glass', 'Social post design: Real Estate, Your New Home, over a grey glass building'],
        ['luxury-living', 'Social post design: Luxury Living, Redefined, a lit modern house with a pool at night'],
        ['dream-home-door', 'Social post design: Find your Dream Home, a modern house seen through an open door'],
        ['real-estate-legacy', 'Social post design: a key passed from one hand to another, on dark blue'],
        ['dream-home-no-stress', 'Social post design: Dream home, No stress. No compromises, a couple shaking hands with an agent in front of a house']
      ]
    }
  };

  var ANSWERS = [
    { id: 'about', q: 'Who is brussd?', keys: ['who', 'about', 'background', 'experience', 'isabela', 'based', 'from', 'bio', 'agent', 'nickname', 'name'], a: INTRO },
    { id: 'build', q: 'What do you build?', keys: ['build', 'services', 'service', 'offer', 'automation', 'automations', 'workflow', 'workflows', 'lead system', 'do you do', 'what do you'], a: 'brussd builds systems that save every lead to your CRM, reply fast, sort leads by fit and follow up until a call is booked. That covers instant lead intake, missed call text back, booking and reminders, and nurture sequences. He also builds the websites behind them, and does graphic design without AI-generated images.', photos: 'designs', links: [{ label: 'See workflows \u2192', href: 'workflows' }, { label: 'See websites \u2192', href: 'websites' }] },
    { id: 'process', q: 'How does it work?', keys: ['process', 'how does it work', 'how it works', 'working together', 'start', 'steps', 'begin', 'invoice', 'contract'], a: 'Every project starts with a conversation, by call, SMS or email, about the problem, the current process and the tools to use. Then brussd sends an invoice that lists everything included, and a contract sets the terms before work starts.' },
    { id: 'cost', q: 'How much does it cost?', keys: ['cost', 'price', 'pricing', 'how much', 'charge', 'fee', 'quote', 'rate', 'budget', 'expensive', 'cheap'], a: 'It depends on what is discussed. Every project is custom, so pricing is shared after your needs are clear. A free lead audit is a good first step.', cta: AUDIT },
    { id: 'time', q: 'How long does it take?', keys: ['long', 'timeline', 'time', 'weeks', 'days', 'deadline', 'turnaround', 'delivery', 'fast', 'quick'], a: 'It depends on the agreed project. A single automation usually takes less than a week, depending on how complex it is. For websites, the timeline depends on scope and is agreed on the call.' },
    { id: 'pay', q: 'How do payments work?', keys: ['pay', 'payment', 'payments', 'deposit', 'down payment', 'milestone', 'retainer'], a: 'brussd sends an invoice that lists everything included. A contract sets the terms, with a 50% down payment, or payment per milestone, before work starts.' },
    { id: 'audit', q: 'What is the free lead audit?', keys: ['audit', 'free', 'call', 'book', 'booking', 'consult', 'meeting', 'schedule'], a: 'It is a short call, about 30 minutes, where brussd spots where your leads are slipping and suggests ideas for fixing it, at no cost. Pick a time with the button below, or email ' + MAIL + '.', cta: AUDIT },
    { id: 'ghl', q: 'Do I need GoHighLevel?', keys: ['gohighlevel', 'highlevel', 'ghl', 'need'], a: 'No. You don’t need GoHighLevel already. It is brussd’s main tool, and a client does not need to have it.' },
    { id: 'crm', q: 'Do you use HubSpot or Follow Up Boss?', keys: ['hubspot', 'follow up boss', 'pipedrive', 'lofty', 'crm', 'zapier', 'n8n'], a: 'Yes. brussd can use them as part of an automation, and can also build the automation inside them. The same goes for Pipedrive and Lofty.' },
    { id: 'tools', q: 'Which tools do you use?', keys: ['tool', 'tools', 'tech', 'stack', 'software', 'claude', 'vs code', 'lovable', 'vercel', 'framer', 'canva'], a: 'GoHighLevel is the main tool. brussd also works with HubSpot, Pipedrive, Lofty, Follow Up Boss, Zapier and n8n, and builds with Claude and VS Code, so projects ship faster. Websites use tools such as Lovable, Vercel, Framer and Cloudflare.' },
    { id: 'web', q: 'Do you build websites too?', keys: ['website', 'websites', 'web', 'site', 'funnel', 'funnels', 'design', 'landing'], a: 'Yes. brussd builds GoHighLevel websites and funnels, and custom responsive websites, such as a seven-page site for Integrated Benefit Systems.' },
    { id: 'b2b', q: 'Do you work with B2B companies?', keys: ['b2b', 'business', 'company', 'companies', 'sales team', 'brokerage', 'brokerages', 'industry', 'who do you'], a: 'Yes. brussd builds lead systems and websites for real estate agents, teams and brokerages, and for B2B sales teams.' },
    { id: 'projects', q: 'What projects can you show?', keys: ['project', 'projects', 'case study', 'portfolio', 'example', 'examples', 'work', 'client', 'clients'], a: 'Two projects come up most. One is a lead system for a real estate advisory firm, whose name is confidential, though the automation is real. The other is a seven-page website for Integrated Benefit Systems.', cta: { label: 'See the projects →', href: '#projects' } },
    { id: 'firm', q: 'Tell me about the lead system', keys: ['advisory', 'lead system', 'instant', 'tier', 'hot', 'warm', 'cold', 'scoring', 'speed'], a: 'It was built in GoHighLevel. Every inquiry gets an instant text and email (based on consent), a Hot, Warm or Cold tier and an agent alert, so no lead waits. The best leads show up first, and results differ for each business.' },
    { id: 'ibs', q: 'Tell me about the Integrated Benefit Systems site', keys: ['integrated', 'benefit', 'benefits', 'ibs', 'seven-page', 'seven page'], a: 'It is a seven-page responsive website for a benefits advisory firm. It sends employers and data-licensing prospects down two separate paths. brussd built it with Claude AI artifacts and VS Code.' },
    { id: 'results', q: 'Do you guarantee results?', keys: ['guarantee', 'guaranteed', 'results', 'promise', 'roi', 'sales', 'leads numbers'], a: 'No. brussd doesn’t promise results. He builds the system carefully and tests it, and results depend on your business.' },
    { id: 'ai', q: 'Do you use AI?', keys: ['ai', 'chatgpt', 'openai', 'artificial', 'agent', 'agents'], a: 'AI is how brussd builds faster. He uses tools such as Claude and VS Code, so projects ship sooner. His graphic design is made without AI-generated images.' },
    { id: 'avail', q: 'When are you available?', keys: ['available', 'availability', 'reply', 'respond', 'response', 'hours', 'timezone', 'online', 'open'], a: 'brussd works independently and replies to messages in under 24 hours. He is open for new clients. You can reach him at ' + MAIL + '.' },
    { id: 'legal', q: 'Is it legal to text my leads?', keys: ['legal', 'law', 'laws', 'compliant', 'compliance', 'tcpa', 'a2p', 'sms', 'consent', 'texting', 'gdpr'], a: 'brussd can’t give legal advice. For messaging laws, each client should check with their own advisor.' },
    { id: 'private', q: 'phone, school, CV', hidden: true, keys: ['phone', 'number', 'school', 'university', 'hobby', 'hobbies', 'cv', 'resume', 'age', 'address', 'married', 'family', 'salary'], a: 'brussd keeps personal details private. What he shares is that he is from Isabela, Philippines, with 3+ years as a real estate agent.' },
    { id: 'contact', q: 'How do I contact brussd?', keys: ['contact', 'email', 'reach', 'message', 'talk', 'hire', 'hello', 'hi', 'hey'], a: 'Email ' + MAIL + '. brussd replies in under 24 hours.', mail: true }
  ];
  var CHIPS = ['about', 'build', 'process', 'cost', 'audit', 'projects', 'web', 'ghl', 'results', 'b2b', 'avail', 'tools'];
  var FALLBACK = { a: 'That isn’t in my notes. Email ' + MAIL + ' and brussd will reply in under 24 hours.', mail: true };
  var STOP = /^(a|an|the|do|does|is|are|you|your|i|me|my|to|of|for|and|or|in|on|with|it|be|this|that|can|will|brussd|please|tell|about)$/;

  var findAnswer = function (text) {
    var q = ' ' + text.toLowerCase().replace(/[^a-z0-9+\- ]+/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
    var words = q.trim().split(' ').filter(function (w) { return w && !STOP.test(w); });
    if (!words.length) return null;
    var best = null, top = 0;
    ANSWERS.forEach(function (entry) {
      var score = 0;
      entry.keys.forEach(function (key) {
        var hit = key.length < 4 ? q.indexOf(' ' + key + ' ') !== -1 : q.indexOf(' ' + key) !== -1;
        if (hit) score += key.indexOf(' ') !== -1 ? 3 : 2;
      });
      if (score > top) { top = score; best = entry; }
    });
    return best;
  };

  var dock = document.querySelector('.dock');
  if (dock) {
    var form = dock.querySelector('.search');
    var input = form.querySelector('input');
    var panel = dock.querySelector('.panel');
    var label = panel.querySelector('[data-label]');
    var list = panel.querySelector('.results');
    var none = panel.querySelector('.no-results');
    var skipOpen = false;
    var chat = null;
    var chatOn = false;
    var servicesMode = false;
    var returnTo = null;
    var asked = {};
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    var searchLabel = input.getAttribute('aria-label');
    var searchHint = input.getAttribute('placeholder');

    var el = function (tag, className, text) {
      var node = document.createElement(tag);
      if (className) node.className = className;
      if (text) node.textContent = text;
      return node;
    };

    /* Targets that live on the home page get a home page link when searched from another page. */
    var resolve = function (href) {
      var id = href.charAt(0) === '#' ? href.slice(1) : '';
      return id && !document.getElementById(id) ? './' + href : href;
    };

    var render = function () {
      var query = input.value.trim().toLowerCase();
      var terms = query ? query.split(/\s+/) : [];
      var showServices = servicesMode && !terms.length;
      var matches = showServices
        ? SEARCH_INDEX.filter(function (item) { return item.group === 'what'; })
        : terms.length
        ? SEARCH_INDEX.filter(function (item) {
            var hay = (item.title + ' ' + item.tag + ' ' + item.blurb + ' ' + item.words).toLowerCase();
            return terms.every(function (term) { return hay.indexOf(term) !== -1; });
          }).slice(0, 6)
        : SEARCH_INDEX.slice(0, 3);

      panel.classList.toggle('is-services', showServices);
      label.textContent = '/ ' + (showServices ? 'What I do' : terms.length ? 'Results' : 'Popular searches');
      list.textContent = '';
      matches.forEach(function (item) {
        var link = el(item.action ? 'button' : 'a', 'result');
        if (item.action) {
          link.type = 'button';
          link.addEventListener('click', startChat);
        } else {
          link.href = resolve(item.href);
        }
        var text = el('span', 'result-text');
        text.append(el('span', 'result-title', item.title), el('span', 'result-blurb', item.blurb));
        link.append(text, el('span', 'result-tag mono', item.tag));
        var li = el('li');
        li.append(link);
        list.append(li);
      });
      list.hidden = matches.length === 0;
      none.hidden = matches.length > 0;
    };

    /* ---- Question and answer mode ---- */
    var log, chipRow;

    var scrollDown = function () { log.scrollTop = log.scrollHeight; };

    var addUser = function (text) {
      log.append(el('p', 'msg msg-user', text));
      scrollDown();
    };

    var botMessage = function (entry) {
      var box = el('div', 'msg msg-bot');
      box.append(el('span', 'who mono', 'brussd'), el('p', '', entry.a));
      var set = entry.photos && PHOTOS[entry.photos];
      if (set) {
        var shots = el('ul', 'shots');
        set.items.forEach(function (shot, i) {
          var img = el('img');
          img.src = 'assets/' + set.dir + '/' + shot[0] + '.webp';
          img.alt = shot[1];
          img.width = 720;
          img.height = 720;
          img.decoding = 'async';
          img.style.setProperty('--i', i);
          var li = el('li');
          li.append(img);
          shots.append(li);
        });
        box.append(shots, el('p', 'shots-note', set.note));
      }
      if (entry.links) {
        var row = el('div', 'msg-actions');
        entry.links.forEach(function (item) {
          var a = el('a', 'btn btn-line', item.label);
          a.href = item.href;
          row.append(a);
        });
        box.append(row);
      }
      if (entry.cta || entry.mail) {
        var link = el('a', 'btn btn-line', entry.cta ? entry.cta.label : 'Email ' + MAIL);
        link.href = entry.cta ? resolve(entry.cta.href) : 'mailto:' + MAIL;
        if (entry.cta && entry.cta.external) { link.target = '_blank'; link.rel = 'noopener'; link.setAttribute('aria-label', entry.cta.label.replace(' →', '') + ' (opens in a new tab)'); }
        box.append(link);
      }
      return box;
    };

    var drawChips = function () {
      chipRow.textContent = '';
      CHIPS.filter(function (id) { return !asked[id]; }).slice(0, 4).forEach(function (id) {
        var entry = ANSWERS.filter(function (a) { return a.id === id; })[0];
        var chip = el('button', 'chip', entry.q);
        chip.type = 'button';
        chip.addEventListener('click', function () { ask(entry.q, entry); });
        chipRow.append(chip);
      });
      chipRow.hidden = !chipRow.children.length;
    };

    var reply = function (entry) {
      var typing = el('div', 'msg msg-bot typing');
      typing.setAttribute('role', 'status');
      typing.append(el('span', 'sr-only', 'brussd is typing'), el('span'), el('span'), el('span'));
      var wait = reduce.matches ? 0 : 550;
      if (wait) { log.append(typing); scrollDown(); }
      setTimeout(function () {
        typing.remove();
        var box = botMessage(entry);
        log.append(box);
        /* Show the start of the answer, not its end. */
        log.scrollTop += box.getBoundingClientRect().top - log.getBoundingClientRect().top - 8;
      }, wait);
    };

    var ask = function (text, known) {
      var entry = known || findAnswer(text) || FALLBACK;
      if (entry.id) asked[entry.id] = true;
      addUser(text);
      reply(entry);
      drawChips();
    };

    var buildChat = function () {
      chat = el('section', 'chat');
      chat.setAttribute('aria-label', 'Ask brussd');
      var head = el('div', 'panel-head');
      var back = el('button', 'panel-close mono', '← back');
      back.type = 'button';
      back.setAttribute('aria-label', 'Back to popular searches');
      back.addEventListener('click', function () { endChat(true); });
      var title = el('p', 'mono', '/ Ask brussd');
      var esc = el('button', 'panel-close mono', 'esc');
      esc.type = 'button';
      esc.setAttribute('aria-label', 'Close (esc)');
      esc.addEventListener('click', function () { close(true); });
      head.append(back, title, esc);
      log = el('div', 'chat-log');
      log.setAttribute('role', 'log');
      log.setAttribute('aria-label', 'Conversation');
      log.tabIndex = 0;
      chipRow = el('div', 'chips');
      chipRow.setAttribute('aria-label', 'Suggested questions');
      chat.append(head, log, chipRow);
      chat.back = back;
      panel.append(chat);
    };

    var startChat = function () {
      if (!chat) buildChat();
      servicesMode = false;
      panel.classList.remove('is-services');
      chatOn = true;
      asked = { about: true };
      log.textContent = '';
      panel.classList.add('is-chat');
      panel.setAttribute('aria-label', 'Ask brussd');
      chat.hidden = false;
      input.value = '';
      syncCue();
      input.setAttribute('aria-label', 'Ask a question about brussd');
      input.setAttribute('placeholder', 'Ask a question about brussd…');
      addUser('Learn more about brussd');
      reply({ a: INTRO, photos: 'land' });
      drawChips();
      skipOpen = true;
      (finePointer.matches ? input : chat.back).focus({ preventScroll: true, focusVisible: false });
      skipOpen = false;
    };

    var endChat = function (refocus) {
      chatOn = false;
      if (chat) chat.hidden = true;
      panel.classList.remove('is-chat');
      panel.setAttribute('aria-label', 'Search results');
      input.setAttribute('aria-label', searchLabel);
      input.setAttribute('placeholder', searchHint);
      input.value = '';
      syncCue();
      render();
      if (refocus) {
        skipOpen = true;
        input.focus();
        skipOpen = false;
      }
    };

    var open = function () {
      form.classList.remove('calm');
      if (chatOn) { panel.hidden = false; return; }
      render();
      panel.hidden = false;
    };
    var close = function (refocus) {
      if (chatOn) endChat(false);
      servicesMode = false;
      panel.classList.remove('is-services');
      panel.hidden = true;
      form.classList.add('calm');
      if (refocus && returnTo) {
        returnTo.focus();
      } else if (refocus && document.activeElement !== input) {
        skipOpen = true;
        input.focus();
        skipOpen = false;
      }
      returnTo = null;
    };

    /* "Learn more" in the About section opens the panel with the service list. */
    var learn = document.querySelector('[data-open-services]');
    if (learn) {
      learn.addEventListener('click', function () {
        if (chatOn) endChat(false);
        servicesMode = true;
        returnTo = learn;
        input.value = '';
        syncCue();
        open();
        render();
        if (finePointer.matches) {
          skipOpen = true;
          input.focus({ preventScroll: true });
          skipOpen = false;
        } else {
          panel.querySelector('.panel-close').focus({ preventScroll: true });
        }
      });
    }

    /* Rotating suggestions: the text sits in a layer over the field, so it can wipe in and out. */
    var LINES = [
      ['Search automations, projects or services\u2026', 'Search projects or services\u2026'],
      'Search projects built by brussd\u2026',
      'Learn more about brussd\u2026',
      'Ask how a lead system works\u2026',
      'Search lead automations\u2026',
      ['See the websites brussd designed\u2026', 'See brussd\u2019s websites\u2026'],
      'Ask about the free lead audit\u2026'
    ];
    var field = el('span', 'search-field');
    input.parentNode.insertBefore(field, input);
    field.append(input);
    var cue = el('span', 'search-cue');
    cue.setAttribute('aria-hidden', 'true');
    var narrow = window.matchMedia('(max-width:480px)');
    var lineText = function (i) { var l = LINES[i]; return typeof l === 'string' ? l : (narrow.matches ? l[1] : l[0]); };
    var line = el('span', 'cue-line', lineText(0));
    cue.append(line);
    field.append(cue);
    input.setAttribute('placeholder', '');
    searchHint = '';
    var cueIndex = 0;
    var cueTimer = null;

    var syncCue = function () { cue.hidden = !!input.value || chatOn; };
    var canRotate = function () {
      return !chatOn && !input.value && document.activeElement !== input && panel.hidden && !document.hidden;
    };
    var swapCue = function () {
      cueIndex = (cueIndex + 1) % LINES.length;
      if (reduce.matches) { line.textContent = lineText(cueIndex); return; }
      var old = line;
      old.classList.add('is-out');
      line = el('span', 'cue-line is-in', lineText(cueIndex));
      cue.append(line);
      setTimeout(function () { old.remove(); }, 450);
    };
    var startRotate = function () {
      if (cueTimer) return;
      cueTimer = setInterval(function () { if (canRotate()) swapCue(); }, 3500);
    };

    /* Hint ring: once the bar has wiped in, outline it for 1.5s so visitors notice it, then wipe it back out. */
    var inner = dock.querySelector('.dock-inner');
    var showHint = function () {
      form.classList.add('hint');
      setTimeout(function () { form.classList.remove('hint'); startRotate(); }, 1950);
    };
    if (reduce.matches) {
      showHint();
    } else {
      inner.addEventListener('animationend', function (e) {
        if (e.target === inner && e.animationName === 'dock-in') showHint();
      });
    }

    input.addEventListener('focus', function () { if (!skipOpen) open(); });
    input.addEventListener('click', open);
    input.addEventListener('input', function () { if (input.value) servicesMode = false; syncCue(); if (!chatOn) open(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!chatOn) { open(); return; }
      var text = input.value.trim();
      if (text) { ask(text); input.value = ''; }
    });
    panel.querySelector('.panel-close').addEventListener('click', function () { close(true); });
    panel.addEventListener('click', function (e) { if (e.target.closest('a')) close(false); });
    dock.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) {
        e.preventDefault();
        close(true);
      }
    });
  }

  /* ---------- Full-size viewer (workflows and websites) ---------- */
  var viewer = document.querySelector('.lb');
  if (viewer) {
    var items = Array.prototype.slice.call(document.querySelectorAll('[data-viewer-item]'));
    var count = viewer.querySelector('.lb-count');
    var title = viewer.querySelector('.lb-title');
    var image = viewer.querySelector('.lb-stage img');
    var stage = viewer.querySelector('.lb-stage');
    var blurb = viewer.querySelector('.lb-blurb');
    var closeBtn = viewer.querySelector('.lb-close');
    var prevBtn = viewer.querySelector('[data-prev]');
    var nextBtn = viewer.querySelector('[data-next]');
    var zoomBtn = viewer.querySelector('.lb-zoom');
    var smallScreen = window.matchMedia('(max-width:720px), (max-height:500px)');
    var current = 0;
    var opener = null;

    /* Zoom to the image's real size, keeping the given point (0 to 1) in view. */
    var setZoom = function (on, x, y) {
      stage.classList.toggle('is-zoomed', on);
      zoomBtn.setAttribute('aria-pressed', String(on));
      zoomBtn.textContent = on ? '−' : '+';
      stage.scrollLeft = on ? x * image.offsetWidth - stage.clientWidth / 2 : 0;
      stage.scrollTop = on ? y * image.offsetHeight - stage.clientHeight / 2 : 0;
    };

    var pad = function (n) { return String(n).padStart(2, '0'); };

    var show = function (index) {
      setZoom(false);
      current = (index + items.length) % items.length;
      var data = items[current].dataset;
      var source = items[current].querySelector('img');
      title.textContent = data.title;
      blurb.textContent = data.blurb;
      count.textContent = data.kind || pad(current + 1) + ' / ' + pad(items.length);
      image.width = source.getAttribute('width');
      image.height = source.getAttribute('height');
      image.src = source.getAttribute('src');
      image.alt = source.alt;
    };

    var openViewer = function (index, from) {
      opener = from;
      show(index);
      viewer.showModal();
      document.documentElement.classList.add('lb-open');
      closeBtn.focus();
    };

    items.forEach(function (item, index) {
      item.addEventListener('click', function () { openViewer(index, item); });
    });
    var featuredBtn = document.querySelector('[data-open-featured]');
    if (featuredBtn) {
      featuredBtn.addEventListener('click', function () { openViewer(0, featuredBtn); });
    }

    zoomBtn.addEventListener('click', function () {
      setZoom(!stage.classList.contains('is-zoomed'), 0.5, 0);
    });
    image.addEventListener('click', function (e) {
      if (!smallScreen.matches) return;
      var box = image.getBoundingClientRect();
      setZoom(!stage.classList.contains('is-zoomed'),
        (e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height);
    });

    closeBtn.addEventListener('click', function () { viewer.close(); });
    if (prevBtn) prevBtn.addEventListener('click', function () { show(current - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { show(current + 1); });

    viewer.addEventListener('close', function () {
      document.documentElement.classList.remove('lb-open');
      if (opener) opener.focus();
    });

    viewer.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        viewer.close();
      } else if (prevBtn && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        e.preventDefault();
        show(current + (e.key === 'ArrowRight' ? 1 : -1));
      } else if (e.key === 'Tab') {
        /* Keep focus inside the dialog. */
        var focusable = Array.prototype.filter.call(
          viewer.querySelectorAll('button, [tabindex="0"]'),
          function (node) { return node.getClientRects().length > 0; });
        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }
})();
