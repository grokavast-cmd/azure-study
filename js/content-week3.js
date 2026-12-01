/* Week 3: Identity & Entra ID. Teaching wording is from the original instructor lessons. */
(function () {
  var c = window.COURSE;
  if (!c.weeks) c.weeks = [];
  c.weeks.push({
    id: "week-3",
    number: 3,
    title: "Identity & Entra ID",
    navTitle: "Identity",
    blurb: "Microsoft Entra ID, SSO, MFA, passwordless, and Conditional Access.",
    intro: "Week 3 covers identity: Microsoft Entra ID; single sign-on, multifactor authentication, and passwordless; and Conditional Access.",
    wrapup: "",
    topics: [
      {
        id: "entra",
        number: 1,
        title: "Microsoft Entra ID",
        short: "The cloud identity service that checks who you are, then what you're allowed to do",
        definition: "Microsoft Entra ID (formerly called Azure Active Directory) is Microsoft's cloud service for **identity**. It stores who your users are and checks they are who they say they are before letting them into apps.",
        analogy: "An office building's reception desk and ID badge system. Reception keeps the list of employees, checks your badge at the door, and decides which floors your badge opens.",
        az900: "**Authentication (AuthN)** proves *who you are*, for example with a password or a fingerprint.\n\n**Authorization (AuthZ)** decides *what you're allowed to do* once you're in.\n\nEntra ID handles sign-in for Azure, Microsoft 365, and thousands of other apps.\n\nEach organization gets its own **tenant**, which is a dedicated copy of Entra ID holding its users and groups. Your free account created one for you.",
        az104: "As an admin, you'll create **users** and **groups** in your tenant and assign access to groups rather than to individuals, so new hires get everything just by joining a group. That's this week's lab. Entra ID can also sync with an on-premises Active Directory using **Entra Connect**, which is the hybrid identity setup.",
        examTrap: {
          title: "Entra ID is not the same as Active Directory Domain Services",
          text: "Entra ID is **not** the same as Active Directory Domain Services, the traditional on-premises version. Entra ID works over the web and doesn't use classic on-premises things like Group Policy or joining PCs to an old-style domain the same way. Also remember: AuthN is identity, AuthZ is permission."
        },
        deeperTitle: "Groups vs Group Policy",
        deeper: "**Groups** and **Group Policy** are two different things:\n\n- **Groups** are just lists of people, like \"Finance team\" or \"Helpdesk\". You give access to the group, and everyone in it gets that access. Both Entra ID and on-premises Active Directory have groups.\n- **Group Policy** is a feature of on-premises Active Directory that pushes **settings onto computers**. For example, it can force every office PC to lock after 10 minutes, set a desktop wallpaper, or block USB drives. Entra ID doesn't have Group Policy. Cloud-managed devices get settings like these through a different tool called **Microsoft Intune**.\n\nSo groups are about *who gets access*, and Group Policy is about *how the computers are configured*. Entra ID has the first but not the second.",
        diagram: "authn-authz",
        practiceIds: ["check-authn", "check-intune"]
      },
      {
        id: "sso-mfa",
        number: 2,
        title: "SSO, MFA, and passwordless",
        short: "Sign in once, prove it two ways, or skip the password",
        definition: "Single sign-on (SSO) means you sign in once and get into many apps. Multifactor authentication (MFA) means proving who you are with two or more different kinds of evidence. Passwordless means signing in with no password at all.",
        analogy: "A theme park. SSO is the wristband you get at the gate that opens every ride. MFA is the gate checking both your ticket *and* your face against your photo. Passwordless is getting in by face scan alone, with no ticket to lose or steal.",
        az900: "**SSO:** one identity and one sign-in for many apps. Users juggle fewer passwords, and admins can cut off all access in one place when someone leaves.\n\n**MFA** combines factors from at least two of these three categories:\n- **Something you know**, like a password or PIN.\n- **Something you have**, like your phone with the Authenticator app, or a security key.\n- **Something you are**, like a fingerprint or your face.\n\n**Passwordless** options in Entra ID include **Windows Hello for Business**, the **Microsoft Authenticator app**, and **FIDO2 security keys** (small USB or tap-to-use hardware keys).",
        az104: "You'll turn on MFA through **security defaults**, which are free, preset protections that are on by default in new tenants, or through **Conditional Access**, which is more flexible and needs a paid license (our next topic). A common real problem is locking yourself out, so admins keep a **break-glass account**: a spare emergency admin account that's excluded from these rules and kept locked away.",
        examTrap: {
          title: "A password plus a security question is not MFA",
          text: "A password plus a security question is **not** MFA. Both are \"something you know\", which is the same factor twice. MFA needs factors from *different* categories."
        },
        deeperTitle: "Where to configure this in Entra ID",
        deeper: "It's all in **Microsoft Entra ID**. In the [Azure portal](https://portal.azure.com), search **Microsoft Entra ID**, or use the dedicated [Entra admin center](https://entra.microsoft.com), which shows the same settings in a cleaner layout. Here's where each piece lives:\n\n- **Security defaults (free, simplest MFA):** go to Entra ID, then **Overview**, then **Properties**, then **Manage security defaults**. It's one on/off switch that makes every user register for MFA. It's usually already on in new tenants like yours.\n- **Authentication methods (passwordless):** go to Entra ID, then **Security**, then **Authentication methods**. Here you choose which methods are allowed, such as the Authenticator app, FIDO2 keys, or Windows Hello.\n- **Conditional Access (flexible MFA rules, paid):** go to Entra ID, then **Security**, then **Conditional Access**. You can't use it while security defaults are on, so it's one or the other. That's the next topic.\n- **SSO for apps:** go to Entra ID, then **Enterprise applications**. You add an app there, such as Salesforce, and set up its single sign-on.\n\nPortal menus get renamed from time to time, so if a label doesn't match, searching the setting name in the top bar usually finds it. Just look, don't change anything yet, because switching off security defaults weakens your account.",
        diagram: "mfa-factors",
        practiceIds: ["check-mfa", "check-sec-defaults"]
      },
      {
        id: "conditional-access",
        number: 3,
        title: "Conditional Access",
        short: "If these signals, then this decision",
        definition: "Conditional Access is Entra ID's rule engine. It checks the details of each sign-in and then decides whether to allow it, block it, or ask for more proof such as MFA.",
        analogy: "A nightclub bouncer with a rulebook. Regulars on a weekday walk straight in. A stranger at 2 AM has to show ID. Anyone on the banned list doesn't get in at all.",
        az900: "Each rule works as **if these signals, then this decision**.\n- **Signals (the \"if\"):** who the user or group is, their location or IP address, their device and whether it's managed, which app they're opening, and how risky the sign-in looks.\n- **Decisions (the \"then\"):** allow access, require MFA, require a compliant device, or block access.\n\nIt exists so security can be strict where the risk is high without annoying people where the risk is low.",
        az104: "Conditional Access needs a **Microsoft Entra ID P1** license (P2 adds risk-based rules). Each policy is built from **assignments** (users, apps, conditions) and **access controls** (grant or block). Always start a new policy in **report-only mode**, which logs what *would* happen without enforcing it, and always exclude your break-glass account so you can't lock yourself out.",
        examTrap: {
          title: "It runs after authentication, and it needs P1 or higher",
          text: "Conditional Access runs **after** the first step of authentication. It decides what happens next, so it's not a firewall that stops traffic before sign-in. Also, it needs **P1 or higher**, not the free tier."
        },
        diagram: "conditional-access-flow",
        practiceIds: ["check-ca"]
      }
    ],

    practice: [
      {
        id: "check-authn",
        topicId: "entra",
        kind: "check",
        title: "Check question",
        prompt: "An employee types their password and gets into the Azure portal, but they get \"access denied\" when opening a VM. Which step succeeded, authentication or authorization, and which one failed?",
        input: "written",
        rubric: {
          groups: [
            ["authn", "authentication", "auth n"],
            ["authz", "authorization", "auth z", "permission"]
          ],
          correctAt: 2,
          partialAt: 1
        },
        lookingFor: "Authentication succeeded (they proved who they are). Authorization failed (they don't have permission on that VM).",
        feedback: "Right, authentication succeeded. To complete the answer, **authorization** is what failed: they proved who they are but don't have permission on that VM."
      },
      {
        id: "check-intune",
        topicId: "entra",
        kind: "check",
        title: "Check question",
        prompt: "A company moves fully to Entra ID and wants every laptop to require a screen lock after 5 minutes. Would they use an Entra ID group, Group Policy, or Intune, and why?",
        input: "written",
        rubric: {
          groups: [["intune"]],
          correctAt: 1,
          partialAt: 1
        },
        lookingFor: "Intune. Screen lock is a computer setting. Entra ID doesn't have Group Policy; cloud-managed devices get settings like these through Microsoft Intune. An Entra ID group is a list of people, not a way to push settings onto laptops.",
        feedback: "Correct, it's Intune. Your summary of Entra ID is also spot on. Entra ID doesn't have Group Policy. Cloud-managed devices get settings like a screen lock through Microsoft Intune."
      },
      {
        id: "check-mfa",
        topicId: "sso-mfa",
        kind: "check",
        title: "Check question",
        prompt: "A user signs in with a password and then a 6-digit code from the Authenticator app on their phone. Is that MFA? Name which category each step belongs to.",
        input: "written",
        rubric: {
          groups: [
            ["mfa", "yes", "multifactor", "multi-factor"],
            ["know", "password"],
            ["have", "phone", "authenticator", "code"]
          ],
          correctAt: 2,
          partialAt: 1
        },
        lookingFor: "Yes, that's MFA: a password (something you know) plus a phone code (something you have).",
        feedback: "Correct, that's MFA: a password (something you know) plus a phone code (something you have)."
      },
      {
        id: "check-sec-defaults",
        topicId: "sso-mfa",
        kind: "check",
        title: "Check question",
        prompt: "Your tenant has security defaults on, and you want an MFA rule that applies only when people sign in from outside the office. Can you do that with security defaults? If not, what do you need?",
        input: "written",
        rubric: {
          groups: [
            ["conditional access", "conditional"],
            ["no", "cannot", "can't", "not", "one or the other", "switch", "off", "all or nothing"]
          ],
          correctAt: 1,
          partialAt: 1
        },
        lookingFor: "No. Security defaults is all or nothing. For \"only when\" you need Conditional Access, and you'd switch security defaults off first. You can't use Conditional Access while security defaults are on.",
        feedback: "Correct. Security defaults is all or nothing, so for \"only when\" you need Conditional Access, and you'd switch security defaults off first. Good deduction from the wording."
      },
      {
        id: "check-ca",
        topicId: "conditional-access",
        kind: "check",
        title: "Check question",
        prompt: "A company wants to block sign-ins from countries where it has no staff, but require MFA only for admins everywhere. Is that one policy or two, and what's the signal and the decision in each?",
        input: "written",
        noOfficialAnswer: true,
        lookingFor: "The model answer isn't in the original lesson. This check question was still open — there is no instructor mark or official solution in the source.",
        feedback: "The model answer isn't in the original lesson. This check question was still open, so there's no instructor mark to show. You can review the Conditional Access concept card — each rule works as **if these signals, then this decision** — and read the exact question wording in Office hours."
      }
    ],
    labNote: {
      title: "Week 3 lab",
      intro: "The original course site does not include a Week 3 lab page.",
      text: "In the Microsoft Entra ID lesson, the instructor said: as an admin, you'll create **users** and **groups** in your tenant and assign access to groups rather than to individuals, so new hires get everything just by joining a group. \"That's this week's lab.\"\n\nThe original lesson does not include the lab steps, a checklist, or a mark."
    },
    challenges: [
      {
        id: "w3-trap-authn-authz",
        kind: "trap",
        topicId: "entra",
        title: "Spot the exam trap",
        hook: "Identity vs permission",
        body: "An employee types their password and gets into the Azure portal, then gets \"access denied\" on a VM. Which succeeded, and which failed?",
        choices: [
          { id: "a", text: "Authorization succeeded; authentication failed.", correct: false },
          { id: "b", text: "Authentication succeeded; authorization failed.", correct: true }
        ],
        reveal: "Authentication (AuthN) proves *who you are*. Authorization (AuthZ) decides *what you're allowed to do* once you're in. They proved who they are but don't have permission on that VM. Also remember: Entra ID is **not** the same as Active Directory Domain Services."
      },
      {
        id: "w3-trap-group-policy",
        kind: "trap",
        topicId: "entra",
        title: "Spot the exam trap",
        hook: "Screen lock after 5 minutes",
        body: "A company has moved fully to Entra ID and wants every laptop to require a screen lock after 5 minutes. Entra ID group, Group Policy, or Intune?",
        choices: [
          { id: "a", text: "An Entra ID group, because groups are how Entra ID configures devices.", correct: false },
          { id: "b", text: "Group Policy, which Entra ID still includes.", correct: false },
          { id: "c", text: "Intune. Entra ID doesn't have Group Policy; groups are lists of people, not computer settings.", correct: true }
        ],
        reveal: "Entra ID doesn't have Group Policy. Cloud-managed devices get settings like these through **Microsoft Intune**. Groups are about *who gets access*; Group Policy is about *how the computers are configured*."
      },
      {
        id: "w3-trap-not-mfa",
        kind: "trap",
        topicId: "sso-mfa",
        title: "Spot the exam trap",
        hook: "Password plus a security question",
        body: "Is a password plus a security question multifactor authentication?",
        choices: [
          { id: "a", text: "Yes — that's two pieces of evidence.", correct: false },
          { id: "b", text: "No. Both are \"something you know\", the same factor twice. MFA needs different categories.", correct: true }
        ],
        reveal: "A password plus a security question is **not** MFA. Both are \"something you know\", which is the same factor twice. MFA needs factors from *different* categories. A password (something you know) plus a 6-digit Authenticator code (something you have) *is* MFA."
      },
      {
        id: "w3-trap-ca-timing",
        kind: "trap",
        topicId: "conditional-access",
        title: "Spot the exam trap",
        hook: "When does Conditional Access run, and on which license?",
        body: "Two claims often appear together. Mark each one true or false.",
        claims: [
          { text: "Conditional Access is a firewall that stops traffic before sign-in.", answer: false },
          { text: "Conditional Access is included in the free Entra ID tier.", answer: false }
        ],
        reveal: "Conditional Access runs **after** the first step of authentication. It decides what happens next, so it's not a firewall that stops traffic before sign-in. Also, it needs **P1 or higher**, not the free tier. (P2 adds risk-based rules.)"
      },
      {
        id: "w3-portal-entra",
        kind: "portal",
        topicId: "sso-mfa",
        title: "What would you do in the portal?",
        hook: "Where do these settings live?",
        body: "You want to look at MFA, passwordless methods, Conditional Access, and SSO for apps — without changing anything yet. Where do you go, and why not switch security defaults off just to look around?",
        choices: [
          { id: "a", text: "Turn off security defaults first so you can click through Conditional Access, then leave it off.", correct: false },
          { id: "b", text: "Search Microsoft Entra ID in the Azure portal (or open entra.microsoft.com). Security defaults, Authentication methods, Conditional Access, and Enterprise applications are all there. Just look: switching off security defaults weakens your account.", correct: true }
        ],
        reveal: "It's all in **Microsoft Entra ID**. In the Azure portal, search **Microsoft Entra ID**, or use the [Entra admin center](https://entra.microsoft.com). Security defaults: Overview, then Properties, then Manage security defaults. Authentication methods: Security, then Authentication methods. Conditional Access: Security, then Conditional Access — you can't use it while security defaults are on, so it's one or the other. SSO for apps: Enterprise applications. Just look, don't change anything yet, because switching off security defaults weakens your account."
      },
      {
        id: "w3-portal-only-when",
        kind: "portal",
        topicId: "sso-mfa",
        title: "What would you do in the portal?",
        hook: "MFA only from outside the office",
        body: "Security defaults are on. You want an MFA rule that applies only when people sign in from outside the office. Can security defaults do that?",
        choices: [
          { id: "a", text: "Yes — security defaults already lets you scope MFA by location.", correct: false },
          { id: "b", text: "No. Security defaults is all or nothing. For \"only when\" you need Conditional Access, and you'd switch security defaults off first.", correct: true }
        ],
        reveal: "Security defaults is all or nothing, so for \"only when\" you need Conditional Access, and you'd switch security defaults off first. You can't use Conditional Access while security defaults are on. Conditional Access needs a Microsoft Entra ID P1 license. Always start a new policy in report-only mode, and always exclude your break-glass account so you can't lock yourself out."
      }
    ],
    officeHours: [
  {
    "topicId": "entra",
    "title": "Microsoft Entra ID",
    "messages": [
      {
        "role": "instructor",
        "time": "Monday, Nov 30, 2026, 5:03 PM (UTC+5)",
        "markdown": "**Week 3, Topic 1: Microsoft Entra ID**\n\n**Definition:** Microsoft Entra ID (formerly called Azure Active Directory) is Microsoft's cloud service for **identity**. It stores who your users are and checks they are who they say they are before letting them into apps.\n\n**Analogy:** An office building's reception desk and ID badge system. Reception keeps the list of employees, checks your badge at the door, and decides which floors your badge opens.\n\n**AZ-900 level:**\n- **Authentication (AuthN)** proves *who you are*, for example with a password or a fingerprint.\n- **Authorization (AuthZ)** decides *what you're allowed to do* once you're in.\n- Entra ID handles sign-in for Azure, Microsoft 365, and thousands of other apps.\n- Each organization gets its own **tenant**, which is a dedicated copy of Entra ID holding its users and groups. Your free account created one for you.\n\n**AZ-104 level:** As an admin, you'll create **users** and **groups** in your tenant and assign access to groups rather than to individuals, so new hires get everything just by joining a group. That's this week's lab. Entra ID can also sync with an on-premises Active Directory using **Entra Connect**, which is the hybrid identity setup.\n\n**Exam trap:** Entra ID is **not** the same as Active Directory Domain Services, the traditional on-premises version. Entra ID works over the web and doesn't use classic on-premises things like Group Policy or joining PCs to an old-style domain the same way. Also remember: AuthN is identity, AuthZ is permission.\n\n**Check question:** An employee types their password and gets into the Azure portal, but they get \"access denied\" when opening a VM. Which step succeeded, authentication or authorization, and which one failed?"
      },
      {
        "role": "learner",
        "time": "Monday, Nov 30, 2026, 5:28 PM (UTC+5)",
        "markdown": "authentication (AuthN) succeeded.\nwe \"assign access to groups rather than to individuals, so new hires get everything just by joining a group\" in entra ID but you mentioned \"Entra ID..doesn't use classic on-premises things like Group Policy, as one of the reasons why Entra ID is not same as Active Directory Domain Service."
      },
      {
        "role": "instructor",
        "time": "Monday, Nov 30, 2026, 5:28 PM (UTC+5)",
        "markdown": "Right, authentication succeeded. To complete the answer, **authorization** is what failed: they proved who they are but don't have permission on that VM.\n\nAnd good catch, that's a confusing name clash. **Groups** and **Group Policy** are two different things:\n\n- **Groups** are just lists of people, like \"Finance team\" or \"Helpdesk\". You give access to the group, and everyone in it gets that access. Both Entra ID and on-premises Active Directory have groups.\n- **Group Policy** is a feature of on-premises Active Directory that pushes **settings onto computers**. For example, it can force every office PC to lock after 10 minutes, set a desktop wallpaper, or block USB drives. Entra ID doesn't have Group Policy. Cloud-managed devices get settings like these through a different tool called **Microsoft Intune**.\n\nSo groups are about *who gets access*, and Group Policy is about *how the computers are configured*. Entra ID has the first but not the second.\n\n**Check question:** A company moves fully to Entra ID and wants every laptop to require a screen lock after 5 minutes. Would they use an Entra ID group, Group Policy, or Intune, and why?"
      },
      {
        "role": "learner",
        "time": "Monday, Nov 30, 2026, 5:34 PM (UTC+5)",
        "markdown": "Entra ID is Microsoft's cloud service for Identity, it checks if the users are, who they say they are (AuthN) and decides what permission do they have (AuthZ). Entra ID does provide facility to create groups and users so that we can assign permissions to groups and new users get permissions automatically. \"every laptop to require a screen lock after 5 minutes\" is a group policy and that is Active Directory Domain Service thing. Since the company has moved to Azure, Microsoft can provide them \"Intune\"."
      },
      {
        "role": "instructor",
        "time": "Monday, Nov 30, 2026, 5:34 PM (UTC+5)",
        "markdown": "Correct, it's Intune. Your summary of Entra ID is also spot on.\n\n"
      }
    ]
  },
  {
    "topicId": "sso-mfa",
    "title": "SSO, MFA, and passwordless",
    "messages": [
      {
        "role": "instructor",
        "time": "Monday, Nov 30, 2026, 5:34 PM (UTC+5)",
        "markdown": "**Week 3, Topic 2: SSO, MFA, and passwordless**\n\n**Definition:** Single sign-on (SSO) means you sign in once and get into many apps. Multifactor authentication (MFA) means proving who you are with two or more different kinds of evidence. Passwordless means signing in with no password at all.\n\n**Analogy:** A theme park. SSO is the wristband you get at the gate that opens every ride. MFA is the gate checking both your ticket *and* your face against your photo. Passwordless is getting in by face scan alone, with no ticket to lose or steal.\n\n**AZ-900 level:**\n- **SSO:** one identity and one sign-in for many apps. Users juggle fewer passwords, and admins can cut off all access in one place when someone leaves.\n- **MFA** combines factors from at least two of these three categories:\n  - **Something you know**, like a password or PIN.\n  - **Something you have**, like your phone with the Authenticator app, or a security key.\n  - **Something you are**, like a fingerprint or your face.\n- **Passwordless** options in Entra ID include **Windows Hello for Business**, the **Microsoft Authenticator app**, and **FIDO2 security keys** (small USB or tap-to-use hardware keys).\n\n**AZ-104 level:** You'll turn on MFA through **security defaults**, which are free, preset protections that are on by default in new tenants, or through **Conditional Access**, which is more flexible and needs a paid license (our next topic). A common real problem is locking yourself out, so admins keep a **break-glass account**: a spare emergency admin account that's excluded from these rules and kept locked away.\n\n**Exam trap:** A password plus a security question is **not** MFA. Both are \"something you know\", which is the same factor twice. MFA needs factors from *different* categories.\n\n**Check question:** A user signs in with a password and then a 6-digit code from the Authenticator app on their phone. Is that MFA? Name which category each step belongs to."
      },
      {
        "role": "learner",
        "time": "Monday, Nov 30, 2026, 6:00 PM (UTC+5)",
        "markdown": "password is something they know and 6-digit code from the Authenticator app on their phone is something the have. MFA is needs factors from two or more different categories. since the user has provided two evidences, this is MFA. \n\nit felt like you started the topic mid flight. where do we configure this? in Entra ID?"
      },
      {
        "role": "instructor",
        "time": "Monday, Nov 30, 2026, 6:00 PM (UTC+5)",
        "markdown": "Correct, that's MFA: a password (something you know) plus a phone code (something you have).\n\nFair point, I skipped the \"where\". Yes, it's all in **Microsoft Entra ID**. In the [Azure portal](https://portal.azure.com), search **Microsoft Entra ID**, or use the dedicated [Entra admin center](https://entra.microsoft.com), which shows the same settings in a cleaner layout. Here's where each piece lives:\n\n- **Security defaults (free, simplest MFA):** go to Entra ID, then **Overview**, then **Properties**, then **Manage security defaults**. It's one on/off switch that makes every user register for MFA. It's usually already on in new tenants like yours.\n- **Authentication methods (passwordless):** go to Entra ID, then **Security**, then **Authentication methods**. Here you choose which methods are allowed, such as the Authenticator app, FIDO2 keys, or Windows Hello.\n- **Conditional Access (flexible MFA rules, paid):** go to Entra ID, then **Security**, then **Conditional Access**. You can't use it while security defaults are on, so it's one or the other. That's the next topic.\n- **SSO for apps:** go to Entra ID, then **Enterprise applications**. You add an app there, such as Salesforce, and set up its single sign-on.\n\nPortal menus get renamed from time to time, so if a label doesn't match, searching the setting name in the top bar usually finds it. Just look, don't change anything yet, because switching off security defaults weakens your account.\n\n**Check question:** Your tenant has security defaults on, and you want an MFA rule that applies only when people sign in from outside the office. Can you do that with security defaults? If not, what do you need?"
      },
      {
        "role": "learner",
        "time": "Monday, Nov 30, 2026, 6:29 PM (UTC+5)",
        "markdown": "\"only when\" indicates condition and with the power of deduction i will deduce that we will apply, Conditional Access (flexible MFA rule), go to Entra ID, then Security, then Conditional Access. You can't use it while security defaults are on, so it's one or the other"
      },
      {
        "role": "instructor",
        "time": "Monday, Nov 30, 2026, 6:29 PM (UTC+5)",
        "markdown": "Correct. Security defaults is all or nothing, so for \"only when\" you need Conditional Access, and you'd switch security defaults off first. Good deduction from the wording.\n\n"
      }
    ]
  },
  {
    "topicId": "conditional-access",
    "title": "Conditional Access",
    "messages": [
      {
        "role": "instructor",
        "time": "Monday, Nov 30, 2026, 6:29 PM (UTC+5)",
        "markdown": "**Week 3, Topic 3: Conditional Access**\n\n**Definition:** Conditional Access is Entra ID's rule engine. It checks the details of each sign-in and then decides whether to allow it, block it, or ask for more proof such as MFA.\n\n**Analogy:** A nightclub bouncer with a rulebook. Regulars on a weekday walk straight in. A stranger at 2 AM has to show ID. Anyone on the banned list doesn't get in at all.\n\n**AZ-900 level:** Each rule works as **if these signals, then this decision**.\n- **Signals (the \"if\"):** who the user or group is, their location or IP address, their device and whether it's managed, which app they're opening, and how risky the sign-in looks.\n- **Decisions (the \"then\"):** allow access, require MFA, require a compliant device, or block access.\n\nIt exists so security can be strict where the risk is high without annoying people where the risk is low.\n\n**AZ-104 level:** Conditional Access needs a **Microsoft Entra ID P1** license (P2 adds risk-based rules). Each policy is built from **assignments** (users, apps, conditions) and **access controls** (grant or block). Always start a new policy in **report-only mode**, which logs what *would* happen without enforcing it, and always exclude your break-glass account so you can't lock yourself out.\n\n**Exam trap:** Conditional Access runs **after** the first step of authentication. It decides what happens next, so it's not a firewall that stops traffic before sign-in. Also, it needs **P1 or higher**, not the free tier.\n\n**Check question:** A company wants to block sign-ins from countries where it has no staff, but require MFA only for admins everywhere. Is that one policy or two, and what's the signal and the decision in each?"
      }
    ]
  }
]
  });
})();
