/* Week 1 course data. Teaching wording is taken from the original instructor lessons.
   Chat asides and timestamps live only under officeHours. */
window.COURSE = {
  id: "az-104",
  title: "AZ-900 + AZ-104 Integrated Study",
  prototypeWeek: 1,
  week: {
    id: "week-1",
    number: 1,
    title: "Cloud concepts",
    intro: "Welcome to class one. Week 1 covers cloud concepts, and we'll take it one topic at a time, with a check question after each, starting with the most basic idea.",
    wrapup: "That wraps up all of Week 1's theory: the consumption model, shared responsibility, deployment models, service models, serverless, and high availability with SLAs. The one thing to review is when SLAs get multiplied: it's only for services that depend on each other in a chain, not for copies of the same thing."
  },
  upcoming: [
    { id: "week-2", number: 2, title: "Core architecture", blurb: "Regions, resource groups, subscriptions." },
    { id: "week-3", number: 3, title: "Identity & Entra ID", blurb: "Entra ID, SSO, MFA, Conditional Access." }
  ],
  topics: [

    {
      id: "consumption",
      number: 1,
      title: "Cloud computing and the consumption model",
      short: "CapEx, OpEx, and paying only for what you use",
      definition: "Cloud computing means renting computing power, storage, and networking from someone else's datacenter over the internet, instead of owning the hardware yourself.",
      analogy: "Think of electricity. You don't build a power plant at home. You plug in, use what you need, and pay the bill for what you used.",
      az900: "Without the cloud, a company buys servers up front, which is a big one-time cost called CapEx (capital expenditure). With the cloud, it pays monthly for what it uses, which is called OpEx (operational expenditure). This is the consumption-based model. It exists so you can start small, scale up fast when demand grows, scale back down when it drops, and never pay for idle hardware.",
      az104: "In practice, \"pay for what you use\" means a running virtual machine keeps billing you even if nobody is using it. The classic beginner mistake is forgetting resources and getting a surprise bill. That's why your Week 1 lab is just to look around. In later weeks you'll learn to stop, delete, and set budgets.",
      examTrap: {
        title: "No upfront cost, and a stopped VM can still bill you",
        text: "The exam likes to ask which model has *no upfront cost*. That's the cloud, OpEx. Also watch for this one: a stopped VM that is only shut down from inside the operating system is still allocated and still billing for compute. It has to be **deallocated** (stopped from the portal) to stop the compute charge."
      },
      practiceIds: ["check-consumption"]
    },
    {
      id: "shared-responsibility",
      number: 2,
      title: "The shared responsibility model",
      short: "What you own vs what Microsoft owns",
      definition: "In the cloud, security and maintenance duties are split between you and Microsoft, and the split changes depending on what kind of service you use.",
      analogy: "Renting a home. In an empty flat (IaaS) the landlord handles the building, but you furnish it, lock the doors, and fix your own appliances. In a furnished serviced apartment (PaaS) the landlord also takes care of furniture and appliances. In a hotel (SaaS) you just bring your luggage and keep track of your room key.",
      az900: "**Microsoft always owns** the physical datacenter, physical network, and physical hosts.\n\n**You always own** your data, your devices, and your accounts and identities.\n\n**Shared, and it shifts by model:** the operating system, network controls, and applications. With IaaS, you patch the operating system. With PaaS, Microsoft does. With SaaS, Microsoft runs nearly everything.",
      az104: "When you build a VM later (Week 15), patching, antivirus, and firewall rules on that VM are your job. If you don't configure network security groups (basic firewall rules on a network), the VM can be exposed. Azure won't fix that for you.",
      examTrap: {
        title: "SaaS does not mean Microsoft is responsible for everything",
        text: "\"With SaaS, Microsoft is responsible for everything.\" That's false. Your **data, devices, and accounts are always yours**, even in Microsoft 365. If someone's password gets phished, that's on the customer."
      },
      diagram: "shared-responsibility",
      practiceIds: ["check-shared"]
    },
    {
      id: "deployment-models",
      number: 3,
      title: "Deployment models (public, private, hybrid)",
      short: "Where the hardware lives, and who owns it",
      definition: "A deployment model describes *where* your cloud resources live and who owns the hardware.",
      analogy: "Transport. A public cloud is like a bus, where many riders share it and you pay per trip. A private cloud is your own car, which is all yours but you buy and maintain it. Hybrid means you drive to the station and take the train for the long stretch.",
      az900: "**Public cloud:** the provider (Azure) owns the hardware and many customers share it. There's no upfront cost and it scales fast.\n\n**Private cloud:** used by one organization only, usually in its own datacenter. It gives the most control, but you pay the CapEx and do all the maintenance.\n\n**Hybrid cloud:** public and private connected together, so workloads can move between them. It's common for companies that have rules forcing some data to stay on-site.\n\nYou'll also see **multi-cloud**, which means using more than one public provider, for example Azure plus AWS.",
      az104: "Hybrid is where admins spend real time. Tools like **Azure Arc** let you manage on-premises servers from the Azure portal, and VPN Gateway or ExpressRoute links your datacenter to Azure. You'll meet both in Weeks 7 and 10.",
      examTrap: {
        title: "Shared hardware is not shared data, and 'must keep some data on-site' means hybrid",
        text: "\"Public cloud means my data is visible to other customers.\" That's false. The hardware is shared, but each customer's resources are isolated from the others. Another favorite: a question describing an organization that \"must keep certain data on its own servers but wants to scale other workloads in the cloud\" is pointing at **hybrid**."
      },
      diagram: "deployment-models",
      practiceIds: ["check-deployment"]
    },

    {
      id: "service-models",
      number: 4,
      title: "Service models (IaaS, PaaS, SaaS)",
      short: "How much of the stack you manage",
      definition: "A service model describes *how much* of the technology stack the provider manages for you and how much is left to you.",
      analogy: "Pizza. With IaaS, you rent a kitchen and bring the ingredients and the cooking. With PaaS, you order delivery and just set the table. With SaaS, you eat at the restaurant and simply order.",
      az900: "**IaaS:** you get raw virtual machines, storage, and networks, and you manage the operating system and everything above it. It gives the most control and the most work. It suits lift-and-shift migration (moving existing servers to the cloud as they are) and custom software. *Example: Azure Virtual Machines.*\n\n**PaaS:** Microsoft runs the operating system, patching, and runtime, and you deploy your code and data. It lets developers move fast without managing servers. *Examples: Azure App Service and Azure SQL Database.*\n\n**SaaS:** you get finished software that you simply use. *Examples: Microsoft 365 and Outlook.*",
      az104: "As an admin, you'll pick between them all the time. In Week 9 you'll deploy to App Service (PaaS) and notice you never touch an operating system, only a \"plan\" that sets the size and price. In Week 15 you'll build a VM (IaaS) and see how many more settings you're responsible for.",
      examTrap: {
        title: "Azure SQL Database is PaaS; SQL Server on a VM is IaaS",
        text: "Azure SQL Database is **PaaS**, but SQL Server installed on an Azure VM is **IaaS**. Same database software, different model. The exam loves to test this distinction."
      },
      deeperTitle: "Who manages the layers underneath the database",
      deeper: "The model depends on **who manages the layers underneath the database**:\n\n**SQL Server on a VM (IaaS):** you install SQL Server on a VM that you own, so you're responsible for patching Windows, patching SQL Server, setting up backups, sizing the VM, and handling high availability. Microsoft gives you only the virtual hardware.\n\n**Azure SQL Database (PaaS):** you never see an operating system or even a SQL Server installation. Microsoft handles patching, backups, and high availability automatically. You just create a database, connect to it, and manage your data, tables, and who can access them.\n\nSo it isn't only that the OS has no special requirements. In PaaS, the OS and database engine are hidden from you entirely and are Microsoft's job. A good rule of thumb: if you can remote into the machine, it's IaaS.\n\n**Scenarios to practice spotting:**\n\n**PaaS:** a team of developers wants to launch a new web app and doesn't want to manage servers or patching, so they deploy their code to **Azure App Service**. Another one is a team that needs a database with automatic backups and no maintenance, which is **Azure SQL Database**.\n\n**SaaS:** a small business needs email, Word, and Teams for 20 staff with nothing to build or maintain, so it signs up for **Microsoft 365**. Another one is a company that wants a ready-made CRM (customer relationship management software) such as Dynamics 365.",
      diagram: "service-models",
      practiceIds: ["check-service-liftshift", "check-service-event"]
    },
    {
      id: "serverless",
      number: 5,
      title: "Serverless computing",
      short: "Code that runs only when an event triggers it",
      definition: "Serverless means your code runs only when an event triggers it, and you pay only for the moments it actually runs.",
      analogy: "A motion-sensor light. It's off and costs nothing until someone walks in, then it switches on, does its job, and switches off again. A normal web app is more like a light left on all day just in case.",
      az900: "Serverless is a form of PaaS. There are still servers, but they're completely hidden and Microsoft scales them automatically, from zero up to thousands of runs and back down. It's **event-driven**: code fires on a trigger like a file upload, a timer, an HTTP request, or a new message in a queue. *Examples: **Azure Functions** for code, and **Logic Apps** for no-code workflows.*",
      az104: "On the Consumption plan, Functions bill per execution, and there's a large monthly free allowance. The catch is the **cold start**: if nothing has run for a while, the first request can be slow while Azure spins up. Paid plans keep instances warm to avoid that.",
      examTrap: {
        title: "Serverless does not mean there are no servers",
        text: "\"Serverless means there are no servers.\" That's false. Servers exist, you just don't manage or pay for idle ones. Also, App Service is **not** serverless by default. It's PaaS that runs and bills continuously, even when nobody is using it."
      },
      practiceIds: ["check-serverless"]
    },
    {
      id: "ha-slas",
      number: 6,
      title: "High availability, scalability, and SLAs",
      short: "Staying up, growing with demand, and the uptime promise",
      definition: "High availability means your service stays up even when something breaks. Scalability means it can grow or shrink with demand. An SLA (Service Level Agreement) is Microsoft's written promise of uptime.",
      analogy: "A shop. High availability is having a backup generator so you stay open during a power cut. Scalability is calling in extra cashiers on a busy day and sending them home when it's quiet.",
      az900: "**SLA:** it's expressed as a percentage, such as 99.9% or 99.99%. Each extra \"9\" means much less allowed downtime. 99.9% allows about 43 minutes a month, while 99.99% allows about 4 minutes. If Microsoft misses the SLA, you get **service credits**, which is a discount, not cash.\n\n**Vertical scaling (scale up):** you make a single machine bigger, with more CPU and RAM.\n\n**Horizontal scaling (scale out):** you add more machines.\n\n**Elasticity:** scaling happens automatically as demand changes.",
      az104: "Higher SLAs come from your architecture choices. A single VM on Premium SSD gets 99.9%. Two or more VMs in an availability set get 99.95%. Spread across availability zones, they get 99.99%. You'll build these in Week 16.",
      examTrap: {
        title: "Chained SLAs multiply, so the combined figure is lower",
        text: "When you chain services together, the overall SLA is the **product** of their SLAs (multiplied), so it's *lower* than either one alone. Two services at 99.9% give about 99.8% combined, not 99.9%."
      },
      deeperTitle: "When SLAs get multiplied, and why scale-out helps availability",
      deeper: "Multiplying SLAs is for services that *depend on each other in a chain*, like a web app that needs a database to work. If either one fails, the whole thing fails. Four identical VMs behind a load balancer aren't a chain. They're *copies* of each other. Also, a load balancer doesn't mean availability zones are in use. It just spreads traffic across whatever VMs you give it.\n\n**Scaled up:** one very big, powerful VM. If the hardware under that VM fails, the website is down.\n\n**Scaled out:** four normal VMs behind a load balancer. If the hardware under one VM fails, the other VMs keep working, so the website still works.\n\nScaling out also improves availability because it removes the **single point of failure**. Scaling up only makes that single point bigger. Keep the phrase \"single point of failure\" in mind, because the exam uses it a lot.",
      diagram: "scale-ha",
      practiceIds: ["check-scale", "check-spof"]
    }
  ],

  practice: [
    {
      id: "check-consumption",
      topicId: "consumption",
      kind: "check",
      title: "Check question",
      prompt: "A startup expects 100 users this month but maybe 10,000 next month. Why would the consumption-based model suit them better than buying their own servers? Answer in your own words.",
      input: "written",
      rubric: {
        groups: [
          ["capex", "upfront", "capital", "invest", "buy their own", "buying servers", "own servers", "purchase"],
          ["opex", "pay for what", "pay only", "consume", "consumption", "monthly", "what they use", "what you use"],
          ["scale", "scale up", "scale down", "scale back", "traffic", "demand", "grow", "shrink"]
        ],
        correctAt: 2,
        partialAt: 1
      },
      lookingFor: "The exam keywords are: no big upfront capital (CapEx), pay only for what you use (OpEx), and scaling up or down as traffic changes. Microsoft also calls avoiding running and maintenance costs removing the burden of datacenter management, meaning power, cooling, and hardware repair.",
      feedback: "That's a strong answer. You got all three exam keywords without me feeding them to you: no big upfront capital (CapEx), pay only for what you use (OpEx), and scaling up or down as traffic changes. One small addition for the exam: you also mentioned running and maintenance costs, and Microsoft calls that removing the burden of datacenter management, meaning power, cooling, and hardware repair."
    },
    {
      id: "check-shared",
      topicId: "shared-responsibility",
      kind: "check",
      title: "Check question",
      prompt: "Your company moves its email to Microsoft 365, which is SaaS. An employee accidentally deletes important files and shares a document publicly. Who's responsible, you or Microsoft, and why?",
      input: "written",
      rubric: {
        groups: [
          ["customer", "you", "the company", "the employee", "us", "ours"],
          ["data", "files", "document", "shared", "accounts", "identity", "identities"]
        ],
        correctAt: 2,
        partialAt: 1,
        failIf: ["microsoft is responsible", "microsoft's fault", "microsoft is at fault"]
      },
      lookingFor: "The customer is responsible. Accidental or not, the data and who it's shared with belong to the customer. Microsoft 365 has some built-in recovery, like the recycle bin and version history, but Microsoft doesn't promise to back up your data for you.",
      feedback: "Correct. Accidental or not, the data and who it's shared with belong to the customer. One thing worth knowing: Microsoft 365 does have some built-in recovery, like the recycle bin and version history, but Microsoft doesn't promise to back up your data for you. That's why companies still buy third-party backup for it."
    },
    {
      id: "check-deployment",
      topicId: "deployment-models",
      kind: "check",
      title: "Check question",
      prompt: "A hospital must keep patient records on its own servers for legal reasons, but wants its public website to handle sudden traffic spikes. Which deployment model fits, and why?",
      input: "written",
      rubric: {
        groups: [["hybrid"]],
        correctAt: 1,
        partialAt: 1
      },
      lookingFor: "Hybrid: some data stays on the hospital's own servers, while the public website can scale in the public cloud. Multi-cloud would not be necessary, since nothing in the scenario needs a second provider.",
      feedback: "Spot on, and ruling out the other options one by one is exactly how to handle exam questions. I'm assuming you meant multi-cloud *wouldn't* be necessary here. If so, you're right, since nothing in the scenario needs a second provider. Small wording note: the term is **multi-cloud**, not \"multi model\"."
    },
    {
      id: "check-service-liftshift",
      topicId: "service-models",
      kind: "check",
      title: "Check question",
      prompt: "A company has an old in-house app that only runs on a specific Windows Server version with custom settings. They want to move it to Azure quickly without rewriting it. IaaS, PaaS, or SaaS, and why?",
      input: "written",
      rubric: {
        groups: [["iaas", "infrastructure as a service"]],
        correctAt: 1,
        partialAt: 1,
        bonus: ["lift", "shift", "without rewriting", "as they are", "existing"]
      },
      lookingFor: "IaaS. The clue is lift-and-shift: moving an existing server-bound app to the cloud without rewriting it. IaaS gives you the virtual machine and the control to keep those custom Windows Server settings.",
      feedback: "You're right, it's IaaS, and spotting \"lift and shift\" in the wording is exactly the clue the exam wants you to catch."
    },
    {
      id: "check-service-event",
      topicId: "service-models",
      kind: "check",
      title: "Check question",
      prompt: "A developer says, \"I want to run my code only when a file is uploaded, and I don't want to think about servers at all.\" Which model is that closest to, and what clue in the sentence gives it away? It also previews our next topic, serverless.",
      input: "written",
      rubric: {
        groups: [["paas", "serverless", "functions", "platform as a service"]],
        correctAt: 1,
        partialAt: 1,
        bonus: ["only when", "file is uploaded", "file uploaded", "event", "trigger"]
      },
      lookingFor: "It's PaaS (and more specifically, serverless). Ruling out IaaS and SaaS is solid. The extra clue is \"only when a file is uploaded,\" which points to something more specific within PaaS: serverless.",
      feedback: "Correct, it's PaaS, and ruling out IaaS and SaaS was solid. You did skip one clue, though: \"**only when a file is uploaded**.\" That phrase points to something more specific within PaaS, which is serverless."
    },
    {
      id: "check-serverless",
      topicId: "serverless",
      kind: "check",
      title: "Check question",
      prompt: "A company needs a script that resizes images, but it runs only about 50 times a month. Would Azure Functions on the Consumption plan or an always-on App Service be cheaper, and why?",
      input: "written",
      rubric: {
        groups: [["function", "consumption"]],
        correctAt: 1,
        partialAt: 1,
        failIf: ["app service would be cheaper", "appservice would be cheaper", "always-on would be cheaper", "always on would be cheaper"]
      },
      lookingFor: "Azure Functions on the Consumption plan would be cheaper. Functions sit idle at no cost and wake up on the trigger, and 50 runs a month falls well inside the Consumption plan's free monthly allowance. An always-on App Service would bill you for every hour of the month to do a few seconds of real work.",
      feedback: "Exactly right. Functions sit idle at no cost and wake up on the trigger, and 50 runs a month falls well inside the Consumption plan's free monthly allowance. An always-on App Service would bill you for every hour of the month to do a few seconds of real work."
    },
    {
      id: "check-scale",
      topicId: "ha-slas",
      kind: "check",
      title: "Check question",
      prompt: "Your web app runs on one VM. During a sale, traffic triples, and you add three more identical VMs behind a load balancer. Is that scaling up or scaling out? And which one also improves availability, and why?",
      input: "written",
      rubric: {
        groups: [
          ["scale out", "scaling out", "horizontal"],
          ["availability", "single point", "spof", "if one fails", "still work", "still up", "load balancer"]
        ],
        correctAt: 1,
        partialAt: 1
      },
      lookingFor: "Adding VMs is scaling out. Making one VM bigger would be scaling up. Scaling out also improves availability because it removes the single point of failure. (Multiplying SLAs does not apply here: these VMs are copies, not a chain, and a load balancer does not by itself mean availability zones are in use.)",
      feedback: "The first half is spot on: adding VMs is **scaling out**, and making one VM bigger is **scaling up**. The second half has two mix-ups that often show up here. Multiplying SLAs is for services that *depend on each other in a chain*, like a web app that needs a database. Four identical VMs behind a load balancer aren't a chain — they're *copies* of each other. A load balancer doesn't mean availability zones are in use; it just spreads traffic across whatever VMs you give it. Scaling out is also the one that improves availability, because it removes the **single point of failure**. Try the follow-up question next, which walks through that idea."
    },
    {
      id: "check-spof",
      topicId: "ha-slas",
      kind: "check",
      title: "Check question, follow-up",
      prompt: "Picture the two setups:\n\n**Scaled up:** one very big, powerful VM.\n\n**Scaled out:** four normal VMs behind a load balancer.\n\nNow the hardware under one VM fails. In each setup, what happens to your website?",
      input: "written",
      rubric: {
        groups: [
          ["down", "unavailable", "outage", "offline", "fails"],
          ["still work", "still up", "still run", "three", "other vm", "remaining", "keep working", "stays up", "stays online"]
        ],
        correctAt: 2,
        partialAt: 1
      },
      lookingFor: "Scaled up: the website will be down. Scaled out: the other VMs keep working, so the website still works. Scaling out removes the single point of failure; scaling up only makes that single point bigger.",
      feedback: "Yes, that's it. Scaling out also improves availability because it removes the **single point of failure**. Scaling up only makes that single point bigger. Keep the phrase \"single point of failure\" in mind, because the exam uses it a lot."
    }
  ],

  quiz: {
    id: "week-1-quiz",
    title: "Week 1 review quiz",
    intro: "Answer all 10. Short answers are fine. You can also use the marked choices, which follow the instructor's correct answers. The bonus is optional.",
    questions: [
      {
        id: "q1",
        prompt: "A company replaces buying servers with a monthly cloud bill. Is that a shift from CapEx to OpEx, or from OpEx to CapEx?",
        choices: [
          { id: "a", text: "CapEx to OpEx", correct: true },
          { id: "b", text: "OpEx to CapEx", correct: false }
        ],
        written: { groups: [["capex to opex", "capex to op"]], correctAt: 1 },
        official: "CapEx to OpEx",
        feedbackCorrect: "Correct. Replacing a big upfront server purchase with a monthly cloud bill is a shift from CapEx to OpEx.",
        feedbackWrong: "The shift is from CapEx to OpEx: buying servers up front is capital expenditure, and a monthly cloud bill is operational expenditure."
      },
      {
        id: "q2",
        prompt: "In every service model (IaaS, PaaS, and SaaS), which three things are **always** the customer's responsibility?",
        multi: true,
        choices: [
          { id: "a", text: "Data", correct: true },
          { id: "b", text: "Devices (laptops and phones users sign in from)", correct: true },
          { id: "c", text: "Accounts and identities", correct: true },
          { id: "d", text: "The physical datacenter", correct: false },
          { id: "e", text: "Physical hosts", correct: false },
          { id: "f", text: "The operating system in every model", correct: false }
        ],
        written: { groups: [["data"], ["device", "laptop", "phone"], ["account", "identity", "identities"]], correctAt: 3, partialAt: 2 },
        official: "Your data, your devices, and your accounts and identities.",
        feedbackCorrect: "Correct. You always own your data, your devices, and your accounts and identities, in every service model.",
        feedbackWrong: "The three that are always yours are **data**, **devices**, and **accounts and identities**. Identity and accounts count as one item. Devices means the laptops and phones your users sign in from. The physical datacenter and physical hosts are always Microsoft's."
      },
      {
        id: "q3",
        prompt: "Who patches the operating system on an Azure VM?",
        choices: [
          { id: "a", text: "The customer", correct: true },
          { id: "b", text: "Microsoft", correct: false },
          { id: "c", text: "It depends on the service model", correct: false }
        ],
        written: { groups: [["customer", "you", "the user", "admin"]], correctAt: 1, failIf: ["it depends"] },
        official: "The customer. A VM is always IaaS.",
        feedbackCorrect: "Correct. An Azure VM is always IaaS, so the customer patches the operating system.",
        feedbackWrong: "The general rule about service models is right — in IaaS the customer patches the OS, and in PaaS Microsoft does — but this question is specifically about an Azure **VM**, and a VM is always IaaS, so the answer is simply **the customer**."
      },
      {
        id: "q4",
        prompt: "A bank keeps customer records in its own datacenter but runs its mobile app's backend in Azure. Which deployment model is that?",
        choices: [
          { id: "a", text: "Public cloud", correct: false },
          { id: "b", text: "Private cloud", correct: false },
          { id: "c", text: "Hybrid cloud", correct: true },
          { id: "d", text: "Multi-cloud", correct: false }
        ],
        written: { groups: [["hybrid"]], correctAt: 1 },
        official: "Hybrid",
        feedbackCorrect: "Correct. Some data stays on the bank's own servers, and other workloads run in Azure, which is hybrid.",
        feedbackWrong: "That's **hybrid**: public and private connected together, which is common when rules force some data to stay on-site."
      },
      {
        id: "q5",
        prompt: "A company uses Azure for its apps and AWS for analytics. What's that called?",
        choices: [
          { id: "a", text: "Hybrid cloud", correct: false },
          { id: "b", text: "Multi-cloud", correct: true },
          { id: "c", text: "Private cloud", correct: false },
          { id: "d", text: "Public cloud only", correct: false }
        ],
        written: { groups: [["multi-cloud", "multicloud", "multi cloud"]], correctAt: 1 },
        official: "Multi-cloud",
        feedbackCorrect: "Correct. Using more than one public provider, for example Azure plus AWS, is multi-cloud.",
        feedbackWrong: "That's **multi-cloud**: using more than one public provider, for example Azure plus AWS. Hybrid is public and private connected together."
      },
      {
        id: "q6",
        prompt: "Is Azure SQL Database IaaS, PaaS, or SaaS?",
        choices: [
          { id: "a", text: "IaaS", correct: false },
          { id: "b", text: "PaaS", correct: true },
          { id: "c", text: "SaaS", correct: false }
        ],
        written: { groups: [["paas"]], correctAt: 1 },
        official: "PaaS",
        feedbackCorrect: "Correct. Azure SQL Database is PaaS: you never see an operating system or a SQL Server installation.",
        feedbackWrong: "Azure SQL Database is **PaaS**. SQL Server installed on an Azure VM would be IaaS — same database software, different model."
      },
      {
        id: "q7",
        prompt: "Is Microsoft 365 IaaS, PaaS, or SaaS?",
        choices: [
          { id: "a", text: "IaaS", correct: false },
          { id: "b", text: "PaaS", correct: false },
          { id: "c", text: "SaaS", correct: true }
        ],
        written: { groups: [["saas"]], correctAt: 1 },
        official: "SaaS",
        feedbackCorrect: "Correct. Microsoft 365 is finished software that you simply use, which is SaaS.",
        feedbackWrong: "Microsoft 365 is **SaaS**: finished software that you simply use, like Outlook, Word, and Teams."
      },
      {
        id: "q8",
        prompt: "True or false: serverless means there are no servers involved.",
        choices: [
          { id: "a", text: "True", correct: false },
          { id: "b", text: "False", correct: true }
        ],
        written: { groups: [["false", "not true", "there are still servers", "servers exist", "servers are hidden"]], correctAt: 1 },
        official: "False",
        feedbackCorrect: "Correct. Servers exist, you just don't manage or pay for idle ones.",
        feedbackWrong: "That's **false**. Servers exist, you just don't manage or pay for idle ones. App Service is also not serverless by default — it's PaaS that runs and bills continuously."
      },
      {
        id: "q9",
        prompt: "An app depends on two services in a chain, each with a 99.9% SLA. Is the combined SLA higher or lower than 99.9%?",
        choices: [
          { id: "a", text: "Higher than 99.9%", correct: false },
          { id: "b", text: "Lower than 99.9%", correct: true },
          { id: "c", text: "Still 99.9%", correct: false }
        ],
        written: { groups: [["lower", "less", "99.8", "product", "multipl"]], correctAt: 1 },
        official: "Lower",
        feedbackCorrect: "Correct. The overall SLA is the product of the two, so two services at 99.9% give about 99.8% combined.",
        feedbackWrong: "It's **lower**. When you chain services together, the overall SLA is the product of their SLAs. Two services at 99.9% give about 99.8% combined, not 99.9%."
      },
      {
        id: "q10",
        prompt: "Which one removes a single point of failure, scaling up or scaling out?",
        choices: [
          { id: "a", text: "Scaling up", correct: false },
          { id: "b", text: "Scaling out", correct: true }
        ],
        written: { groups: [["scale out", "scaling out", "horizontal"]], correctAt: 1 },
        official: "Scaling out",
        feedbackCorrect: "Correct. Scaling out removes the single point of failure. Scaling up only makes that single point bigger.",
        feedbackWrong: "It's **scaling out**. Scaling out removes the single point of failure. Scaling up only makes that single point bigger."
      }
    ],
    bonus: {
      id: "q-bonus",
      prompt: "You shut down a VM from inside Windows. Are you still paying for its compute? What should you do instead?",
      choices: [
        { id: "a", text: "No, compute billing stops as soon as Windows is shut down.", correct: false },
        { id: "b", text: "Yes. Deallocate it by stopping it from the portal or CLI so Azure releases the hardware. You may still pay a little for disk storage.", correct: true },
        { id: "c", text: "Yes, so you should delete the VM completely to stop all charges.", correct: false }
      ],
      written: {
        groups: [
          ["yes", "still paying", "still bill", "still charged", "compute charge", "still allocated"],
          ["deallocat", "stop from the portal", "stopped from the portal", "portal or cli", "from the portal"]
        ],
        correctAt: 2,
        partialAt: 1
      },
      official: "Yes, you are still paying for compute. Deallocate the VM by stopping it from the portal or CLI so Azure releases the hardware and stops charging for compute. A deallocated VM still exists and can be started again, and you still pay a small amount for its disk storage. It is not the same as deleting it.",
      feedbackCorrect: "Yes — it keeps billing for compute until you **deallocate** it, which means stopping the VM from the portal or CLI so Azure releases the hardware. A deallocated VM still exists and can be started again, and you still pay a small amount for its disk storage. It is not discarded or deleted.",
      feedbackWrong: "You are still paying for compute. The term is **deallocate**: stopping the VM from the portal or CLI so Azure releases the hardware and stops charging for compute. It's not discarding or deleting it. A deallocated VM still exists and can be started again, and you still pay a small amount for its disk storage."
    }
  },

  lab: {
    title: "Week 1 lab",
    intro: "Create your free Azure account, sign in to the Azure portal, and just look around. Find the search bar, the list of services, and \"Cost Management\". **Don't create any resources yet.** Next week we'll make your first resource group, where you'll get some real hands-on practice.",
    timeNote: "The sign-up itself takes about 10 minutes.",
    steps: [
      { id: "account", title: "Create a free Azure account", detail: "Go to the Azure free account page and start the free trial with a Microsoft account of your own.", href: "https://azure.microsoft.com/free/", hrefLabel: "azure.microsoft.com/free" },
      { id: "portal", title: "Sign in to the Azure portal", detail: "Open the portal with the account you just created.", href: "https://portal.azure.com", hrefLabel: "portal.azure.com" },
      { id: "search", title: "Find the search bar", detail: "Look around the top of the portal until you can see the search bar." },
      { id: "services", title: "Find the list of services", detail: "Browse the list of services so you know where things live. Don't create any of them yet." },
      { id: "cost", title: "Find Cost Management", detail: "Locate Cost Management. A running resource keeps billing even if nobody is using it, and this is where you'll keep an eye on that later." },
      { id: "no-resources", title: "Don't create any resources yet", detail: "Just look around this week. The first resource group comes next week." }
    ],
    stuckTitle: "If you get stuck",
    stuck: [
      { title: "You have to create the account yourself", text: "Azure's sign-up checks that you're a real person using **your own phone number and your own card**, so it would stall at a step only you can finish, and the account should belong to you from the start. Don't have someone else invent a password and send it to you." },
      { title: "The usual sign-up steps", text: "1. Go to the [Azure free account page](https://azure.microsoft.com/free/) and click **Try Azure for free**.\n2. Sign in with a Microsoft account (Outlook or Hotmail) or create one. Pick a strong password and save it in a password manager.\n3. Verify your phone with the SMS code.\n4. Enter your card. Azure makes a small temporary hold to confirm it's real, and you won't be charged unless you upgrade to pay-as-you-go yourself.\n5. Once you land in the [Azure portal](https://portal.azure.com), look around and don't create anything yet." },
      { title: "Your card is declined", text: "If your card gets declined (some Pakistani debit cards block international online payments), enable international transactions in your bank's app first." },
      { title: "Microsoft blocked the account, especially if you started through GitHub", text: "That's a common problem when signing up through GitHub. Microsoft's fraud checks often flag new accounts linked through GitHub, especially when they come from a VPN or a new device.\n\nTry this instead:\n1. Turn off any VPN or proxy.\n2. Open a private or incognito browser window.\n3. Create a plain Microsoft account first at [Microsoft account signup](https://signup.live.com) using a regular email such as Gmail or Outlook, not GitHub.\n4. Then go to the [Azure free account page](https://azure.microsoft.com/free/) and sign in with that new account.\n\nIf it still blocks you, keep the exact error text, since the wording tells you whether it's a phone, card, or identity check." },
      { title: "You're a student", text: "If you're a student, [Azure for Students](https://azure.microsoft.com/free/students/) needs no card at all, just a university email." }
    ]
  },

  challenges: [
    {
      id: "trap-upfront", kind: "trap", topicId: "consumption", title: "Spot the exam trap",
      hook: "Which model has no upfront cost?",
      body: "The exam likes to ask which model has no upfront cost. What's the answer?",
      choices: [
        { id: "a", text: "Private cloud / buying your own servers (CapEx)", correct: false },
        { id: "b", text: "The cloud, OpEx", correct: true }
      ],
      reveal: "The exam likes to ask which model has *no upfront cost*. That's the cloud, OpEx."
    },
    {
      id: "trap-deallocate", kind: "trap", topicId: "consumption", title: "Spot the exam trap",
      hook: "Stopped vs deallocated",
      body: "You shut down a virtual machine from inside the operating system. Has compute billing stopped?",
      choices: [
        { id: "a", text: "Yes. Once the OS is shut down, compute charges stop.", correct: false },
        { id: "b", text: "No. It is still allocated and still billing for compute until it is deallocated (stopped from the portal).", correct: true }
      ],
      reveal: "A stopped VM that is only shut down from inside the operating system is still allocated and still billing for compute. It has to be **deallocated** (stopped from the portal) to stop the compute charge."
    },
    {
      id: "trap-saas-everything", kind: "trap", topicId: "shared-responsibility", title: "Spot the exam trap",
      hook: "Does SaaS mean Microsoft does everything?",
      body: "Is this statement true or false? \"With SaaS, Microsoft is responsible for everything.\"",
      choices: [
        { id: "a", text: "True — in Microsoft 365, Microsoft owns it all.", correct: false },
        { id: "b", text: "False — your data, devices, and accounts are always yours, even in Microsoft 365.", correct: true }
      ],
      reveal: "\"With SaaS, Microsoft is responsible for everything.\" That's false. Your **data, devices, and accounts are always yours**, even in Microsoft 365. If someone's password gets phished, that's on the customer."
    },
    {
      id: "trap-public-visible", kind: "trap", topicId: "deployment-models", title: "Spot the exam trap",
      hook: "Is public-cloud data visible to other customers?",
      body: "Is this statement true or false? \"Public cloud means my data is visible to other customers.\"",
      choices: [
        { id: "a", text: "True — shared hardware means shared data.", correct: false },
        { id: "b", text: "False — the hardware is shared, but each customer's resources are isolated.", correct: true }
      ],
      reveal: "\"Public cloud means my data is visible to other customers.\" That's false. The hardware is shared, but each customer's resources are isolated from the others."
    },
    {
      id: "trap-hybrid-wording", kind: "trap", topicId: "deployment-models", title: "Spot the exam trap",
      hook: "The 'must keep some data on its own servers' wording",
      body: "An organization must keep certain data on its own servers but wants to scale other workloads in the cloud. Which model is the question pointing at?",
      choices: [
        { id: "a", text: "Public cloud", correct: false },
        { id: "b", text: "Private cloud", correct: false },
        { id: "c", text: "Hybrid", correct: true },
        { id: "d", text: "Multi-cloud", correct: false }
      ],
      reveal: "A question describing an organization that \"must keep certain data on its own servers but wants to scale other workloads in the cloud\" is pointing at **hybrid**."
    },
    {
      id: "trap-sql", kind: "trap", topicId: "service-models", title: "Spot the exam trap",
      hook: "Same database software, different model",
      body: "Match the service to the model.",
      pairs: [
        { item: "Azure SQL Database", answer: "PaaS" },
        { item: "SQL Server installed on an Azure VM", answer: "IaaS" }
      ],
      options: ["IaaS", "PaaS", "SaaS"],
      reveal: "Azure SQL Database is **PaaS**, but SQL Server installed on an Azure VM is **IaaS**. Same database software, different model. The exam loves to test this distinction. A good rule of thumb: if you can remote into the machine, it's IaaS."
    },
    {
      id: "trap-serverless-servers", kind: "trap", topicId: "serverless", title: "Spot the exam trap",
      hook: "Are there really no servers?",
      body: "Two claims often appear together. Mark each one true or false.",
      claims: [
        { text: "Serverless means there are no servers.", answer: false },
        { text: "App Service is serverless by default.", answer: false }
      ],
      reveal: "\"Serverless means there are no servers.\" That's false. Servers exist, you just don't manage or pay for idle ones. Also, App Service is **not** serverless by default. It's PaaS that runs and bills continuously, even when nobody is using it."
    },
    {
      id: "trap-sla-product", kind: "trap", topicId: "ha-slas", title: "Spot the exam trap",
      hook: "Two services at 99.9%",
      body: "You chain two services together, each with a 99.9% SLA. What's the combined SLA?",
      choices: [
        { id: "a", text: "Still 99.9%", correct: false },
        { id: "b", text: "Higher than 99.9%", correct: false },
        { id: "c", text: "About 99.8% — lower, because the overall SLA is the product of the two.", correct: true }
      ],
      reveal: "When you chain services together, the overall SLA is the **product** of their SLAs (multiplied), so it's *lower* than either one alone. Two services at 99.9% give about 99.8% combined, not 99.9%. This rule is only for services that depend on each other in a chain, not for copies of the same thing behind a load balancer."
    },
    {
      id: "portal-look-around", kind: "portal", topicId: "consumption", title: "What would you do in the portal?",
      hook: "Your first visit this week",
      body: "You just signed in to the Azure portal for the Week 1 lab. What should you do?",
      choices: [
        { id: "a", text: "Create a virtual machine so you have something to practice on.", correct: false },
        { id: "b", text: "Look around: find the search bar, the list of services, and Cost Management. Don't create any resources yet.", correct: true },
        { id: "c", text: "Create your first resource group today, then stop.", correct: false }
      ],
      reveal: "The Week 1 lab is to sign in and just look around. Find the search bar, the list of services, and \"Cost Management\". **Don't create any resources yet.** Next week you'll make your first resource group."
    },
    {
      id: "portal-forgotten-vm", kind: "portal", topicId: "consumption", title: "What would you do in the portal?",
      hook: "A running VM nobody is using",
      body: "In practice, \"pay for what you use\" means a running virtual machine keeps billing you even if nobody is using it. You notice a VM that was left running. You only shut it down from inside Windows. What should you do about compute charges?",
      choices: [
        { id: "a", text: "Nothing more — Windows is off, so compute billing has stopped.", correct: false },
        { id: "b", text: "Deallocate it by stopping it from the portal, so Azure releases the hardware and stops the compute charge.", correct: true },
        { id: "c", text: "Delete the VM. That's the only way to stop paying anything at all.", correct: false }
      ],
      reveal: "A running VM keeps billing even if nobody is using it. Shutting it down from inside the OS leaves it allocated and still billing for compute. It has to be **deallocated** (stopped from the portal) to stop the compute charge. A deallocated VM still exists and can be started again, and you still pay a small amount for its disk storage. In later weeks you'll also learn to set budgets. Cost Management is one of the places the Week 1 lab asks you to find, for this reason."
    },
    {
      id: "portal-app-service", kind: "portal", topicId: "service-models", title: "What would you do in the portal?",
      hook: "A team that doesn't want to manage servers",
      body: "A team of developers wants to launch a new web app and doesn't want to manage servers or patching. In the portal, where should they deploy their code?",
      choices: [
        { id: "a", text: "An Azure Virtual Machine, so they can install the runtime themselves.", correct: false },
        { id: "b", text: "Azure App Service — they never touch an operating system, only a plan that sets the size and price.", correct: true },
        { id: "c", text: "Microsoft 365, because it is finished software.", correct: false }
      ],
      reveal: "That's a PaaS scenario from the lesson: they deploy their code to **Azure App Service**. As an admin you'll notice you never touch an operating system, only a \"plan\" that sets the size and price. Microsoft 365 is SaaS (finished software you simply use), and a VM would be IaaS — more control, and much more work."
    },
    {
      id: "portal-functions-images", kind: "portal", topicId: "serverless", title: "What would you do in the portal?",
      hook: "A script that barely runs",
      body: "A company needs a script that resizes images, but it runs only about 50 times a month. Which portal choice is cheaper, and why?",
      choices: [
        { id: "a", text: "An always-on App Service, so the script is ready instantly every time.", correct: false },
        { id: "b", text: "Azure Functions on the Consumption plan: it sits idle at no cost, wakes on the trigger, and 50 runs a month falls well inside the free monthly allowance.", correct: true }
      ],
      reveal: "Functions sit idle at no cost and wake up on the trigger, and 50 runs a month falls well inside the Consumption plan's free monthly allowance. An always-on App Service would bill you for every hour of the month to do a few seconds of real work. App Service is not serverless by default."
    }
  ],
  officeHours: [
  {
    "topicId": "consumption",
    "title": "Cloud computing and the consumption model",
    "messages": [
      {
        "role": "instructor",
        "time": "Tuesday, Nov 10, 2026, 1:27 PM (UTC+5)",
        "markdown": "Welcome to class one. Week 1 covers cloud concepts, and we'll take it one topic at a time, with a check question after each, starting with the most basic idea.\n\n**Topic 1: Cloud computing and the consumption model**\n\n**Definition:** Cloud computing means renting computing power, storage, and networking from someone else's datacenter over the internet, instead of owning the hardware yourself.\n\n**Analogy:** Think of electricity. You don't build a power plant at home. You plug in, use what you need, and pay the bill for what you used.\n\n**AZ-900 level:** Without the cloud, a company buys servers up front, which is a big one-time cost called CapEx (capital expenditure). With the cloud, it pays monthly for what it uses, which is called OpEx (operational expenditure). This is the consumption-based model. It exists so you can start small, scale up fast when demand grows, scale back down when it drops, and never pay for idle hardware.\n\n**AZ-104 level:** In practice, \"pay for what you use\" means a running virtual machine keeps billing you even if nobody is using it. The classic beginner mistake is forgetting resources and getting a surprise bill. That's why your Week 1 lab is just to look around. In later weeks you'll learn to stop, delete, and set budgets.\n\n**Exam trap:** The exam likes to ask which model has *no upfront cost*. That's the cloud, OpEx. Also watch for this one: a stopped VM that is only shut down from inside the operating system is still allocated and still billing for compute. It has to be **deallocated** (stopped from the portal) to stop the compute charge.\n\n**Check question:** A startup expects 100 users this month but maybe 10,000 next month. Why would the consumption-based model suit them better than buying their own servers? Answer in your own words."
      },
      {
        "role": "learner",
        "time": "Tuesday, Nov 10, 2026, 5:11 PM (UTC+5)",
        "markdown": "The startup would have to risk big, if they want their own servers with additional costs that are usually associated with running and maintaining the servers. if they acquire cloud service would not require them to invest huge capital, they can pay for what they consume in the beginning and scale up or down based on the traffic they receive."
      },
      {
        "role": "instructor",
        "time": "Tuesday, Nov 10, 2026, 5:11 PM (UTC+5)",
        "markdown": "That's a strong answer. You got all three exam keywords without me feeding them to you: no big upfront capital (CapEx), pay only for what you use (OpEx), and scaling up or down as traffic changes. One small addition for the exam: you also mentioned running and maintenance costs, and Microsoft calls that removing the burden of datacenter management, meaning power, cooling, and hardware repair.\n\n"
      }
    ]
  },
  {
    "topicId": "shared-responsibility",
    "title": "The shared responsibility model",
    "messages": [
      {
        "role": "instructor",
        "time": "Tuesday, Nov 10, 2026, 5:11 PM (UTC+5)",
        "markdown": "**Topic 2: The shared responsibility model**\n\n**Definition:** In the cloud, security and maintenance duties are split between you and Microsoft, and the split changes depending on what kind of service you use.\n\n**Analogy:** Renting a home. In an empty flat (IaaS) the landlord handles the building, but you furnish it, lock the doors, and fix your own appliances. In a furnished serviced apartment (PaaS) the landlord also takes care of furniture and appliances. In a hotel (SaaS) you just bring your luggage and keep track of your room key.\n\n**AZ-900 level:**\n- **Microsoft always owns** the physical datacenter, physical network, and physical hosts.\n- **You always own** your data, your devices, and your accounts and identities.\n- **Shared, and it shifts by model:** the operating system, network controls, and applications. With IaaS, you patch the operating system. With PaaS, Microsoft does. With SaaS, Microsoft runs nearly everything.\n\n**AZ-104 level:** When you build a VM later (Week 15), patching, antivirus, and firewall rules on that VM are your job. If you don't configure network security groups (basic firewall rules on a network), the VM can be exposed. Azure won't fix that for you.\n\n**Exam trap:** \"With SaaS, Microsoft is responsible for everything.\" That's false. Your **data, devices, and accounts are always yours**, even in Microsoft 365. If someone's password gets phished, that's on the customer.\n\n**Check question:** Your company moves its email to Microsoft 365, which is SaaS. An employee accidentally deletes important files and shares a document publicly. Who's responsible, you or Microsoft, and why?"
      },
      {
        "role": "learner",
        "time": "Tuesday, Nov 10, 2026, 5:48 PM (UTC+5)",
        "markdown": "In a SaaS, the customer is still ,responsible for data, accounts and identity. \"accidentally\" is not an excuse admissible. the customer will be held responsible"
      },
      {
        "role": "instructor",
        "time": "Tuesday, Nov 10, 2026, 5:48 PM (UTC+5)",
        "markdown": "Correct. Accidental or not, the data and who it's shared with belong to the customer. One thing worth knowing: Microsoft 365 does have some built-in recovery, like the recycle bin and version history, but Microsoft doesn't promise to back up your data for you. That's why companies still buy third-party backup for it.\n\n"
      }
    ]
  },
  {
    "topicId": "deployment-models",
    "title": "Deployment models (public, private, hybrid)",
    "messages": [
      {
        "role": "instructor",
        "time": "Tuesday, Nov 10, 2026, 5:48 PM (UTC+5)",
        "markdown": "**Topic 3: Deployment models (public, private, hybrid)**\n\n**Definition:** A deployment model describes *where* your cloud resources live and who owns the hardware.\n\n**Analogy:** Transport. A public cloud is like a bus, where many riders share it and you pay per trip. A private cloud is your own car, which is all yours but you buy and maintain it. Hybrid means you drive to the station and take the train for the long stretch.\n\n**AZ-900 level:**\n- **Public cloud:** the provider (Azure) owns the hardware and many customers share it. There's no upfront cost and it scales fast.\n- **Private cloud:** used by one organization only, usually in its own datacenter. It gives the most control, but you pay the CapEx and do all the maintenance.\n- **Hybrid cloud:** public and private connected together, so workloads can move between them. It's common for companies that have rules forcing some data to stay on-site.\n- You'll also see **multi-cloud**, which means using more than one public provider, for example Azure plus AWS.\n\n**AZ-104 level:** Hybrid is where admins spend real time. Tools like **Azure Arc** let you manage on-premises servers from the Azure portal, and VPN Gateway or ExpressRoute links your datacenter to Azure. You'll meet both in Weeks 7 and 10.\n\n**Exam trap:** \"Public cloud means my data is visible to other customers.\" That's false. The hardware is shared, but each customer's resources are isolated from the others. Another favorite: a question describing an organization that \"must keep certain data on its own servers but wants to scale other workloads in the cloud\" is pointing at **hybrid**.\n\n**Check question:** A hospital must keep patient records on its own servers for legal reasons, but wants its public website to handle sudden traffic spikes. Which deployment model fits, and why?"
      },
      {
        "role": "learner",
        "time": "Wednesday, Nov 11, 2026, 5:10 PM (UTC+5)",
        "markdown": "well, in a public deployment model, there is no option for private servers. while the resources of each customers are isolated, the hardware is shared. In private dep. model, there is no option for public anything. that leaves us with hybrid, a combination of public and private servers. that will fit for this hospital's needs perfectly. there is another model, multi model in which u acquire cloud services from multiple CSPs but that would be necessary here."
      },
      {
        "role": "instructor",
        "time": "Wednesday, Nov 11, 2026, 5:10 PM (UTC+5)",
        "markdown": "Spot on, and ruling out the other options one by one is exactly how to handle exam questions. I'm assuming you meant multi-cloud *wouldn't* be necessary here. If so, you're right, since nothing in the scenario needs a second provider. Small wording note: the term is **multi-cloud**, not \"multi model\".\n\n"
      }
    ]
  },
  {
    "topicId": "service-models",
    "title": "Service models (IaaS, PaaS, SaaS)",
    "messages": [
      {
        "role": "instructor",
        "time": "Wednesday, Nov 11, 2026, 5:10 PM (UTC+5)",
        "markdown": "**Topic 4: Service models (IaaS, PaaS, SaaS)**\n\n**Definition:** A service model describes *how much* of the technology stack the provider manages for you and how much is left to you.\n\n**Analogy:** Pizza. With IaaS, you rent a kitchen and bring the ingredients and the cooking. With PaaS, you order delivery and just set the table. With SaaS, you eat at the restaurant and simply order.\n\n**AZ-900 level:**\n- **IaaS:** you get raw virtual machines, storage, and networks, and you manage the operating system and everything above it. It gives the most control and the most work. It suits lift-and-shift migration (moving existing servers to the cloud as they are) and custom software. *Example: Azure Virtual Machines.*\n- **PaaS:** Microsoft runs the operating system, patching, and runtime, and you deploy your code and data. It lets developers move fast without managing servers. *Examples: Azure App Service and Azure SQL Database.*\n- **SaaS:** you get finished software that you simply use. *Examples: Microsoft 365 and Outlook.*\n\n**AZ-104 level:** As an admin, you'll pick between them all the time. In Week 9 you'll deploy to App Service (PaaS) and notice you never touch an operating system, only a \"plan\" that sets the size and price. In Week 15 you'll build a VM (IaaS) and see how many more settings you're responsible for.\n\n**Exam trap:** Azure SQL Database is **PaaS**, but SQL Server installed on an Azure VM is **IaaS**. Same database software, different model. The exam loves to test this distinction.\n\n**Check question:** A company has an old in-house app that only runs on a specific Windows Server version with custom settings. They want to move it to Azure quickly without rewriting it. IaaS, PaaS, or SaaS, and why?"
      },
      {
        "role": "learner",
        "time": "Wednesday, Nov 11, 2026, 5:29 PM (UTC+5)",
        "markdown": "\"old in-house app\" tells us, devs won't be inclined to change and they need service that suits \"lift and shift\" where they migrate without changing anything. Sounds like a job for IaaS. if i am correct, give me scenarios for Paas and Saas as well please. also throw light WHY, Azure SQL Database is PaaS, but SQL Server installed on an Azure VM is IaaS? is it because SQL Server is installed on VM and SQL Database doesn't require OS configuration or rather doesn't have any specific requirement regarding OS?"
      },
      {
        "role": "instructor",
        "time": "Wednesday, Nov 11, 2026, 5:29 PM (UTC+5)",
        "markdown": "You're right, it's IaaS, and spotting \"lift and shift\" in the wording is exactly the clue the exam wants you to catch.\n\nYour SQL reasoning is also basically right. The model depends on **who manages the layers underneath the database**:\n- **SQL Server on a VM (IaaS):** you install SQL Server on a VM that you own, so you're responsible for patching Windows, patching SQL Server, setting up backups, sizing the VM, and handling high availability. Microsoft gives you only the virtual hardware.\n- **Azure SQL Database (PaaS):** you never see an operating system or even a SQL Server installation. Microsoft handles patching, backups, and high availability automatically. You just create a database, connect to it, and manage your data, tables, and who can access them.\n\nSo it isn't only that the OS has no special requirements. In PaaS, the OS and database engine are hidden from you entirely and are Microsoft's job. A good rule of thumb: if you can remote into the machine, it's IaaS.\n\n**Scenarios to practice spotting:**\n- **PaaS:** a team of developers wants to launch a new web app and doesn't want to manage servers or patching, so they deploy their code to **Azure App Service**. Another one is a team that needs a database with automatic backups and no maintenance, which is **Azure SQL Database**.\n- **SaaS:** a small business needs email, Word, and Teams for 20 staff with nothing to build or maintain, so it signs up for **Microsoft 365**. Another one is a company that wants a ready-made CRM (customer relationship management software) such as Dynamics 365.\n\n**Check question:** A developer says, \"I want to run my code only when a file is uploaded, and I don't want to think about servers at all.\" Which model is that closest to, and what clue in the sentence gives it away? It also previews our next topic, serverless."
      },
      {
        "role": "learner",
        "time": "Wednesday, Nov 11, 2026, 5:35 PM (UTC+5)",
        "markdown": "\"run my code only\" and \"don't want to think about servers\" points to not having to do with OS and its maintenance (which is IaaS territory). PaaS provides exactly that, Microsoft will take care of the OS the client will deploy its code. Since this is not a finished software being acquired, this is not SaaS also."
      },
      {
        "role": "instructor",
        "time": "Wednesday, Nov 11, 2026, 5:35 PM (UTC+5)",
        "markdown": "Correct, it's PaaS, and ruling out IaaS and SaaS was solid. You did skip one clue, though: \"**only when a file is uploaded**.\" That phrase points to something more specific within PaaS, which is serverless.\n\n"
      }
    ]
  },
  {
    "topicId": "serverless",
    "title": "Serverless computing",
    "messages": [
      {
        "role": "instructor",
        "time": "Wednesday, Nov 11, 2026, 5:35 PM (UTC+5)",
        "markdown": "**Topic 5: Serverless computing**\n\n**Definition:** Serverless means your code runs only when an event triggers it, and you pay only for the moments it actually runs.\n\n**Analogy:** A motion-sensor light. It's off and costs nothing until someone walks in, then it switches on, does its job, and switches off again. A normal web app is more like a light left on all day just in case.\n\n**AZ-900 level:** Serverless is a form of PaaS. There are still servers, but they're completely hidden and Microsoft scales them automatically, from zero up to thousands of runs and back down. It's **event-driven**: code fires on a trigger like a file upload, a timer, an HTTP request, or a new message in a queue. *Examples: **Azure Functions** for code, and **Logic Apps** for no-code workflows.*\n\n**AZ-104 level:** On the Consumption plan, Functions bill per execution, and there's a large monthly free allowance. The catch is the **cold start**: if nothing has run for a while, the first request can be slow while Azure spins up. Paid plans keep instances warm to avoid that.\n\n**Exam trap:** \"Serverless means there are no servers.\" That's false. Servers exist, you just don't manage or pay for idle ones. Also, App Service is **not** serverless by default. It's PaaS that runs and bills continuously, even when nobody is using it.\n\n**Check question:** A company needs a script that resizes images, but it runs only about 50 times a month. Would Azure Functions on the Consumption plan or an always-on App Service be cheaper, and why?"
      },
      {
        "role": "learner",
        "time": "Thursday, Nov 12, 2026, 5:16 PM (UTC+5)",
        "markdown": "50 times is, just a little more than in every 24-HOUR.  that is costly, \"an always-on App Service\" would be expensive. it would be way more cost effective, if there is way that something listens for the trigger of event that requires resizing of an image. Azure functions can fill that gap easily."
      },
      {
        "role": "instructor",
        "time": "Thursday, Nov 12, 2026, 5:16 PM (UTC+5)",
        "markdown": "Exactly right. Functions sit idle at no cost and wake up on the trigger, and 50 runs a month falls well inside the Consumption plan's free monthly allowance. An always-on App Service would bill you for every hour of the month to do a few seconds of real work.\n\n"
      }
    ]
  },
  {
    "topicId": "ha-slas",
    "title": "High availability, scalability, and SLAs",
    "messages": [
      {
        "role": "instructor",
        "time": "Thursday, Nov 12, 2026, 5:16 PM (UTC+5)",
        "markdown": "**Topic 6: High availability, scalability, and SLAs**\n\n**Definition:** High availability means your service stays up even when something breaks. Scalability means it can grow or shrink with demand. An SLA (Service Level Agreement) is Microsoft's written promise of uptime.\n\n**Analogy:** A shop. High availability is having a backup generator so you stay open during a power cut. Scalability is calling in extra cashiers on a busy day and sending them home when it's quiet.\n\n**AZ-900 level:**\n- **SLA:** it's expressed as a percentage, such as 99.9% or 99.99%. Each extra \"9\" means much less allowed downtime. 99.9% allows about 43 minutes a month, while 99.99% allows about 4 minutes. If Microsoft misses the SLA, you get **service credits**, which is a discount, not cash.\n- **Vertical scaling (scale up):** you make a single machine bigger, with more CPU and RAM.\n- **Horizontal scaling (scale out):** you add more machines.\n- **Elasticity:** scaling happens automatically as demand changes.\n\n**AZ-104 level:** Higher SLAs come from your architecture choices. A single VM on Premium SSD gets 99.9%. Two or more VMs in an availability set get 99.95%. Spread across availability zones, they get 99.99%. You'll build these in Week 16.\n\n**Exam trap:** When you chain services together, the overall SLA is the **product** of their SLAs (multiplied), so it's *lower* than either one alone. Two services at 99.9% give about 99.8% combined, not 99.9%.\n\n**Check question:** Your web app runs on one VM. During a sale, traffic triples, and you add three more identical VMs behind a load balancer. Is that scaling up or scaling out? And which one also improves availability, and why?"
      },
      {
        "role": "learner",
        "time": "Friday, Nov 13, 2026, 7:01 PM (UTC+5)",
        "markdown": "Increasing number of VMs is scaling out. Increasing the size of VM (CPU/RAM) would be scaling up. overall SLA is product of each SLA of service (multiplied) which is lower, assuming load balancer is an indicator of usage of availability zones, it would lead to 99.8% not 99.9%. scaling up would improve more availability."
      },
      {
        "role": "instructor",
        "time": "Friday, Nov 13, 2026, 7:01 PM (UTC+5)",
        "markdown": "The first half is spot on: adding VMs is **scaling out**, and making one VM bigger is **scaling up**. The second half has two mix-ups, so let's untangle them.\n\n**Mix-up 1: the SLA multiplication rule doesn't apply here.** Multiplying SLAs is for services that *depend on each other in a chain*, like a web app that needs a database to work. If either one fails, the whole thing fails. Four identical VMs behind a load balancer aren't a chain. They're *copies* of each other. Also, a load balancer doesn't mean availability zones are in use. It just spreads traffic across whatever VMs you give it.\n\n**Mix-up 2: which one improves availability.** Try this instead of me telling you. Picture the two setups:\n- **Scaled up:** one very big, powerful VM.\n- **Scaled out:** four normal VMs behind a load balancer.\n\nNow the hardware under one VM fails. In each setup, what happens to your website?"
      },
      {
        "role": "learner",
        "time": "Friday, Nov 13, 2026, 7:04 PM (UTC+5)",
        "markdown": "in case of scaled up, the website will be down. in the case of scaled out there are still three VMs working, so the website will still work"
      },
      {
        "role": "instructor",
        "time": "Friday, Nov 13, 2026, 7:04 PM (UTC+5)",
        "markdown": "Yes, that's it. Scaling out also improves availability because it removes the **single point of failure**. Scaling up only makes that single point bigger. Keep the phrase \"single point of failure\" in mind, because the exam uses it a lot.\n\nThat wraps up all of Week 1's theory: the consumption model, shared responsibility, deployment models, service models, serverless, and high availability with SLAs. Your answers this week were strong. The one thing to review is **when SLAs get multiplied**: it's only for services that depend on each other in a chain, not for copies of the same thing.\n\n"
      }
    ]
  },
  {
    "topicId": "lab",
    "title": "Week 1 lab",
    "messages": [
      {
        "role": "instructor",
        "time": "Friday, Nov 13, 2026, 7:04 PM (UTC+5)",
        "markdown": "**Week 1 lab:** create your [free Azure account](https://azure.microsoft.com/free/), sign in to the [Azure portal](https://portal.azure.com), and just look around. Find the search bar, the list of services, and \"Cost Management\". **Don't create any resources yet.** Next week we'll make your first resource group, where you'll get some real hands-on practice.\n\nNow go do the lab. When you finish, tell the Study Director what you actually did."
      },
      {
        "role": "learner",
        "time": "Sunday, Nov 15, 2026, 5:04 PM (UTC+5)",
        "markdown": "can u create an account for me. select a password on ur own and just tell me, ill change it later"
      },
      {
        "role": "instructor",
        "time": "Sunday, Nov 15, 2026, 5:04 PM (UTC+5)",
        "markdown": "I'd rather you do this one yourself, for two reasons. Azure's sign-up checks that you're a real person using **your own phone number and your own card**, so it would stall at a step only you can finish, and the account should belong to you from the start. I also can't send a password in chat, so if I made one up you'd end up with a login you can't safely see.\n\nIt takes about 10 minutes, and it's this week's lab anyway. Here's how:\n\n1. Go to the [Azure free account page](https://azure.microsoft.com/free/) and click **Try Azure for free**.\n2. Sign in with a Microsoft account (Outlook or Hotmail) or create one. Pick a strong password and save it in a password manager.\n3. Verify your phone with the SMS code.\n4. Enter your card. Azure makes a small temporary hold to confirm it's real, and you won't be charged unless you upgrade to pay-as-you-go yourself.\n5. Once you land in the [Azure portal](https://portal.azure.com), look around and don't create anything yet.\n\nIf your card gets declined (some Pakistani debit cards block international online payments), enable international transactions in your bank's app first. If you get stuck on any screen, send me a screenshot."
      },
      {
        "role": "learner",
        "time": "Sunday, Nov 15, 2026, 5:06 PM (UTC+5)",
        "markdown": "microsoft blocked the creation of account. i was creating it through github"
      },
      {
        "role": "instructor",
        "time": "Sunday, Nov 15, 2026, 5:06 PM (UTC+5)",
        "markdown": "That's a common problem when signing up through GitHub. Microsoft's fraud checks often flag new accounts linked through GitHub, especially when they come from a VPN or a new device.\n\nTry this instead:\n1. Turn off any VPN or proxy.\n2. Open a private or incognito browser window.\n3. Create a plain Microsoft account first at [Microsoft account signup](https://signup.live.com) using a regular email such as Gmail or Outlook, not GitHub.\n4. Then go to the [Azure free account page](https://azure.microsoft.com/free/) and sign in with that new account.\n\nIf it still blocks you, send me a screenshot or the exact error text, since the wording tells us whether it's a phone, card, or identity check. Also, if you're a student, [Azure for Students](https://azure.microsoft.com/free/students/) needs no card at all, just a university email."
      }
    ]
  },
  {
    "topicId": "quiz",
    "title": "Week 1 review quiz",
    "messages": [
      {
        "role": "instructor",
        "time": "Monday, Nov 16, 2026, 8:26 PM (UTC+5)",
        "markdown": "**Week 1 review quiz.** Answer all 10 in one message. Short answers are fine, and I'll mark them together.\n\n1. A company replaces buying servers with a monthly cloud bill. Is that a shift from CapEx to OpEx, or from OpEx to CapEx?\n2. In every service model (IaaS, PaaS, and SaaS), which three things are **always** the customer's responsibility?\n3. Who patches the operating system on an Azure VM?\n4. A bank keeps customer records in its own datacenter but runs its mobile app's backend in Azure. Which deployment model is that?\n5. A company uses Azure for its apps and AWS for analytics. What's that called?\n6. Is Azure SQL Database IaaS, PaaS, or SaaS?\n7. Is Microsoft 365 IaaS, PaaS, or SaaS?\n8. True or false: serverless means there are no servers involved.\n9. An app depends on two services in a chain, each with a 99.9% SLA. Is the combined SLA higher or lower than 99.9%?\n10. Which one removes a single point of failure, scaling up or scaling out?\n\n**Bonus:** You shut down a VM from inside Windows. Are you still paying for its compute? What should you do instead?"
      },
      {
        "role": "learner",
        "time": "Monday, Nov 16, 2026, 9:17 PM (UTC+5)",
        "markdown": "1-CapEx to OpEx\n2-identity, accounts and data\n3-it depends on the service model, in IaaS customer does that, in PaaS Microsoft does that.\n4-Hybrid model\n5-they're using different cloud service providers, so that is multi cloud\n6-PaaS\n7-SaaS\n8-False\n9-lower\n10-scaling out\nBonus-answered: VM that is shut down is still \"acquired\" you have to discard it completely. i dont know that the correct terminology."
      },
      {
        "role": "instructor",
        "time": "Monday, Nov 16, 2026, 9:17 PM (UTC+5)",
        "markdown": "**8.5 out of 10, plus half the bonus.** That's a strong first quiz.\n\n- **1, 4, 5, 6, 7, 8, 9, 10:** all correct.\n- **2, half a mark:** you got data and accounts/identities, but \"identity\" and \"accounts\" count as one item. The missing third one is **devices**, meaning the laptops and phones your users sign in from.\n- **3, half a mark:** your rule about service models is right, but the question was specifically about an Azure **VM**, and a VM is always IaaS, so the answer is simply **the customer**.\n- **Bonus, half a mark:** you're right that it keeps billing. The term you were looking for is **deallocate**, which means stopping the VM from the portal or CLI so Azure releases the hardware and stops charging for compute. It's not discarding or deleting it. A deallocated VM still exists and can be started again, and you still pay a small amount for its disk storage.\n\nReady for Topic 2, resources and resource groups, whenever you are."
      },
      {
        "role": "learner",
        "time": "Tuesday, Nov 17, 2026, 5:09 PM (UTC+5)",
        "markdown": "topic 2 please"
      }
    ]
  }
]
};

(function () {
  var c = window.COURSE;
  if (!c.weeks) c.weeks = [];
  c.weeks.unshift({
    id: "week-1",
    number: 1,
    title: "Cloud concepts",
    navTitle: "Cloud concepts",
    blurb: "Consumption, shared responsibility, deployment and service models, serverless, and SLAs.",
    intro: c.week.intro,
    wrapup: c.week.wrapup,
    topics: c.topics,
    practice: c.practice,
    quiz: c.quiz,
    lab: c.lab,
    challenges: c.challenges,
    officeHours: c.officeHours
  });
})();
