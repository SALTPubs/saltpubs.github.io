/* 由现有页面原文整理的首页详情数据；文字与链接保持原样，修改内容时直接编辑本文件。 */
researchThemes = [
  {
    "id": "human-ai",
    "anchor": "humanai",
    "number": "01",
    "title": "Human-AI Interaction",
    "status": "current",
    "cover": "images/ocean-atlas/theme-human-ai.png",
    "caption": "Human Agency · Productive Friction · AI Agents",
    "intro": "We study how people keep a say when they work with AI agents: when a system should act, when it should wait, and how people take part in decisions about AI.",
    "members": [],
    "publications": [],
    "projects": [
      {
        "id": "productive-friction",
        "title": "Productive Friction: AI-Mediated Research",
        "body": "As AI takes on more of scientific work, we design for what fluent output can hide: judgment, critical taste, and a researcher’s ownership of the ideas. Instead of removing all friction, our systems add the right friction where human thinking matters most. In CoQuest (CHI 2024), small pauses let people form a view before AI elaborates, which strengthened their sense of authorial control. In PersonaFlow (DIS 2025), people choose and customize expert personas, which increased ownership and recall without adding cognitive load. In Perspectra (CHI 2026), threaded debate among AI experts led to more critical thinking and proposal revision than a group chat, treating AI responses as positions to question rather than text to copy. This work is described in the talk <a class=\"text_href\" href=\"https://socioai-sig.github.io/talk/\">“AI Scientists” with Productive Friction</a> and continues in the CSCW 2026 special interest group <a class=\"text_href\" href=\"https://socioai-sig.github.io/\">Rethinking Social Computing Research in the Age of AI</a>, which asks how AI can help researchers build lasting understanding rather than quick answers.",
        "members": [],
        "publicationKey": ""
      },
      {
        "id": "workforce-training",
        "title": "Workforce Training: AI-Mediated Communication",
        "body": "We co-design AI with the service providers who will use it, across services where the stakes differ. In libraries, where most questions are lower stakes and less sensitive, <a class=\"text_href\" href=\"https://yunhuang.web.illinois.edu/\">Prof. Yun Huang</a>’s IMLS Early Career project, <i>Empowering Libraries with Conversational AI</i>, helps library staff build and judge conversational agents for their own services. Interviews and think-aloud studies with library professionals identified the criteria they use, such as matching a patron’s intent, staying true to sources, keeping the right tone, and saying when an answer is unknown (CHI 2025). In public safety, where conversations are high stakes and often sensitive, we study how dispatchers respond to community members’ safety reports. Across both settings, we build on our NSF-supported work on LLM-simulated personas, such as PersonaFlow (DIS 2025), so that trainees can rehearse difficult conversations with simulated patrons and community members before they happen with real people.</p><p>People increasingly turn to chatbots in vulnerable moments. Our work studies how conversational agents can encourage <a class=\"text_href\" href=\"https://doi.org/10.1145/3313831.3376175\">deep self-disclosure</a> (CHI 2020), serve as a <a class=\"text_href\" href=\"https://doi.org/10.1145/3392836\">mediator to a real mental health professional</a> (CSCW 2020), and bring <a class=\"text_href\" href=\"https://doi.org/10.1145/3449196\">human experts into chatbot journaling guidance</a> (CSCW 2021). More recently, we examined how large language models can help responders <a class=\"text_href\" href=\"https://doi.org/10.1145/3711012\">offer emotional support in community safety reporting</a> (CSCW 2025).",
        "members": [],
        "publicationKey": ""
      }
    ]
  },
  {
    "id": "privacy",
    "anchor": "privacy",
    "number": "02",
    "title": "Generative AI Safety",
    "status": "current",
    "cover": "images/ocean-atlas/theme-privacy.png",
    "caption": "Youth-centered AI · Child-centered AI · AI Evaluation",
    "intro": "We study how young people and families meet generative AI, and build benchmarks and safeguards around the risks they actually face.",
    "members": [],
    "publications": [],
    "projects": [
      {
        "id": "youth-safety",
        "title": "Youth-Centered AI Safety",
        "body": "Young people use generative AI every day, yet most safety tools are not built around their risks. Working with teens, parents, and experts, <a class=\"text_href\" href=\"https://yangwang.ischool.illinois.edu/\">Prof. Yang Wang</a> and <a class=\"text_href\" href=\"https://yunhuang.web.illinois.edu/\">Prof. Yun Huang</a> study <a class=\"text_href\" href=\"https://www.computer.org/csdl/proceedings-article/sp/2025/223600a090/224AompDDwc\">parent–child perceptions of generative AI safety</a> (IEEE S&amp;P 2025) and built <a class=\"text_href\" href=\"https://www.usenix.org/system/files/soups2025-yu.pdf\">YAIR</a>, a taxonomy of youth-centered generative AI risks drawn from real data (SOUPS 2025). Building on it, <a class=\"text_href\" href=\"https://doi.org/10.1145/3719027.3765168\">YouthSafe</a> is a youth-centric safety benchmark and safeguard model for large language models (CCS 2025), and recent work sets out <a class=\"text_href\" href=\"https://doi.org/10.1145/3772318.3793265\">principles of safe AI companions for youth</a> from parent and expert perspectives (CHI 2026).</p><p>With NSF support, they also lead a project on teaching high school students about cybersecurity and AI ethics through empathy-driven, hands-on work. The study <a class=\"text_href\" href=\"https://ieeexplore.ieee.org/document/10179333\">“How technical do you get? I’m an English teacher”</a> (IEEE S&amp;P 2023) follows how teachers and students take up these topics in real classrooms, including teachers who do not come from a technical field.",
        "members": [],
        "publicationKey": ""
      },
      {
        "id": "child-ai",
        "title": "Child-centered AI",
        "body": "This project designs AI with children, K–12 educators, and families in mind, with a particular interest in creativity. It asks how AI can support learning and making while young people remain the ones doing the creative work. Related work studies <a class=\"text_href\" href=\"https://doi.org/10.1145/3749517\">emotions and conflicts in parent–child homework interactions</a> (IMWUT 2025) and how AI can support <a class=\"text_href\" href=\"https://doi.org/10.1145/3706598.3713341\">collaborative family decision-making</a> in college applications (CHI 2025).</p><p>In special education, <a class=\"text_href\" href=\"https://yunhuang.web.illinois.edu/\">Prof. Yun Huang</a> is a co-investigator on the <a class=\"text_href\" href=\"https://www.nsf.gov/awardsearch/show-award/?AWD_ID=2229873\">NSF AI Institute for Transforming Education for Children with Speech and Language Processing Challenges</a>. Her work examines how AI changes the documentation and intervention work of school-based speech-language pathologists, who serve children receiving special education services. This includes <a class=\"text_href\" href=\"https://doi.org/10.1145/3678884.3681819\">SOAP.AI</a>, a collaborative tool that uses multimodal generative AI to document behavior in videos (CSCW Companion 2024), <a class=\"text_href\" href=\"https://doi.org/10.1145/3678884.3687137\">responsible use of large multimodal AI to analyze social behaviors</a> (CSCW Companion 2024), and <a class=\"text_href\" href=\"https://doi.org/10.1007/978-3-031-98465-5_17\">design goals for AI-enhanced speech-language intervention documentation</a> (AIED 2025). Related work examines <a class=\"text_href\" href=\"https://doi.org/10.1145/3706598.3713965\">what makes cognitive training programs hard to design for children with autism and other developmental disabilities</a> (CHI 2025), and a NAIRR pilot explores multimodal large language models for training speech-language pathologists. She also co-organized the CHI 2024 special interest group on <a class=\"text_href\" href=\"https://doi.org/10.1145/3613905.3643984\">AI-driven support for people with speech and language difficulties</a>.",
        "members": [],
        "publicationKey": ""
      },
      {
        "id": "genai-risk",
        "title": "Generative AI Evaluation",
        "body": "We study how to evaluate generative AI, from the user experience it creates to the risks it carries, including in extended reality. A <a class=\"text_href\" href=\"https://doi.org/10.1145/3491102.3501855\">literature review of UX research on conversational human-AI interaction</a> (CHI 2022) examined how the field studies conversational AI, and <a class=\"text_href\" href=\"https://doi.org/10.1145/3706598.3714045\">EvAlignUX</a> (CHI 2025) helps UX researchers explore evaluation metrics with support from large language models. <a class=\"text_href\" href=\"https://arxiv.org/abs/2611.16287\">RiskLens</a> (arXiv 2026) helps early-stage teams judge whether past AI incidents transfer to new products, ranking evidence from 2,034 incidents and 10,443 AI products with evaluation criteria contributed by users. Related work examines how people place trust in artificially generated profiles on social networks.",
        "members": [],
        "publicationKey": ""
      }
    ]
  },
  {
    "id": "past",
    "anchor": "others",
    "number": "03",
    "title": "Accessibility and Inclusive AI",
    "status": "current",
    "cover": "images/ocean-atlas/theme-past-projects.png",
    "caption": "Inclusive AI · DHH · BLV",
    "intro": "We design AI and computing with Deaf and Hard of Hearing communities, with people who are blind or have low vision, and with underserved groups who deserve a say in how AI behaves.",
    "members": [],
    "publications": [],
    "projects": [
      {
        "id": "inclusiveAI",
        "title": "Inclusive AI",
        "body": "Sponsored by OpenAI's <a class=\"text_href\" href=\"https://openai.com/blog/democratic-inputs-to-ai\">Democratic Inputs to AI</a> program, <a class=\"text_href\" href=\"inclusiveai.html\">Inclusive.AI</a> is a platform where underserved groups discuss, propose, and vote on how AI systems should behave, using governance mechanisms from decentralized autonomous organizations (DAOs). Building on our <a class=\"text_href\" href=\"https://arxiv.org/abs/2304.09822\">analysis of how DAOs work in practice</a>, we ran randomized online experiments with 235 participants, including people with disabilities and people from the Global South. Participants decided how text-to-image models should depict people for underspecified prompts such as “a CEO” or “a nurse,” while we compared ranked and quadratic voting and equal and unequal distributions of voting tokens. The work is a collaboration with UC Berkeley and the Stanford Social Media Lab, with findings published in <a class=\"text_href\" href=\"https://www.nature.com/articles/s41598-026-40180-8\">Scientific Reports</a> (2026) and related work on <a class=\"text_href\" href=\"https://ojs.aaai.org/index.php/AIES/article/view/36720\">aligning AI with public values</a> through deliberation (AIES 2025).",
        "members": [],
        "publicationKey": ""
      },
      {
        "id": "signmaku",
        "title": "Deaf and Hard-of-Hearing",
        "body": "With NSF support, the <a class=\"text_href\" href=\"https://saltlabuiuc.github.io/nsf-dhh/\">Explanatory Captions and AI project</a>, a collaboration with Gallaudet University and the University of Notre Dame, designs AI to make STEM video learning more accessible for Deaf and Hard-of-Hearing learners. <a class=\"text_href\" href=\"https://doi.org/10.1145/3613904.3642287\">Signmaku</a> (CHI 2024) lets viewers comment on videos in American Sign Language, with cartoon and robotic styles that protect privacy and strengthen a sense of community. Related work explores <a class=\"text_href\" href=\"https://doi.org/10.1007/s11423-022-10137-5\">collaborative caption editing</a> (ETR&amp;D 2022), adapts the <a class=\"text_href\" href=\"https://doi.org/10.1145/3563657.3595980\">think-aloud method</a> for Deaf and Hard-of-Hearing students (DIS 2023), and designs <a class=\"text_href\" href=\"https://doi.org/10.1145/3710953\">AI avatars with customizable signs and voices</a> for Deaf\u2013hearing communication in mixed reality (CSCW 2025).",
        "members": [],
        "publicationKey": ""
      },
      {
        "id": "inclusive-privacy",
        "title": "Inclusive Privacy and Security",
        "body": "<a class=\"text_href\" href=\"https://yangwang.ischool.illinois.edu/\">Prof. Yang Wang</a> studies privacy and security for people who are blind or have low vision. His <a class=\"text_href\" href=\"https://www.nsf.gov/awardsearch/showAward?AWD_ID=1652497\">NSF CAREER award</a> on <a class=\"text_href\" href=\"http://inclusiveprivacy.org/\">Inclusive Privacy</a> began with how people with visual impairments sign in and manage passwords, from a contextual inquiry of authentication in daily life (SOUPS 2015) to <a class=\"text_href\" href=\"https://doi.org/10.1145/2971648.2971722\">UniPass</a>, a smart device–based password manager (UbiComp 2016). Related work includes <a class=\"text_href\" href=\"https://www.usenix.org/conference/soups2023/presentation/kaushik\">GuardLens</a> for safer web browsing and an <a class=\"text_href\" href=\"https://www.usenix.org/conference/soups2023/presentation/zhou\">accessible crypto wallet</a> (both SOUPS 2023), and a study of how generative AI can <a class=\"text_href\" href=\"https://doi.org/10.1145/3663547.3746353\">make shopping sites clearer for screen reader users</a> (ASSETS 2025).",
        "members": [],
        "publicationKey": ""
      },
      {
        "id": "visual-privacy",
        "title": "Protecting Private Visual Content",
        "body": "With an <a class=\"text_href\" href=\"https://www.nsf.gov/awardsearch/showAward?AWD_ID=2126314\">NSF SaTC award</a>, <a class=\"text_href\" href=\"https://yangwang.ischool.illinois.edu/\">Prof. Yang Wang</a> and collaborators build algorithms and tools so blind people can find and protect private content in images: a <a class=\"text_href\" href=\"https://doi.org/10.1145/3544548.3580922\">disability-first dataset of private visual information</a> collected with blind people (CHI 2023), a study of <a class=\"text_href\" href=\"https://doi.org/10.1145/3587281.3587296\">what blind people expect from visual assistance technologies</a> (W4A 2023), <a class=\"text_href\" href=\"https://www.usenix.org/conference/soups2023/presentation/zhang\">ImageAlly</a>, a human–AI approach to detecting and redacting private image content (SOUPS 2023), and <a class=\"text_href\" href=\"https://doi.org/10.1145/3613904.3642713\">accessible obfuscation support</a> (CHI 2024). A recent study examines how blind and low-vision people <a class=\"text_href\" href=\"https://doi.org/10.1145/3663547.3746335\">manage visual privacy with generative AI</a> (ASSETS 2025).",
        "members": [],
        "publicationKey": ""
      }
    ]
  }
];
