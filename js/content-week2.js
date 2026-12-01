/* Week 2: Core architecture. Teaching wording is from the original instructor lessons. */
(function () {
  var c = window.COURSE;
  if (!c.weeks) c.weeks = [];
  c.weeks.push({
    id: "week-2",
    number: 2,
    title: "Core architecture",
    navTitle: "Architecture",
    blurb: "Regions, region pairs, and availability zones; resources and resource groups; subscriptions and management groups.",
    intro: "Week 2 covers core architecture: regions, region pairs, and availability zones; resources and resource groups; and subscriptions and management groups.",
    wrapup: "That finishes Week 2's theory. The one thing to remember is **least privilege**: give access at the narrowest level that works.",
    topics: [
      {
        id: "regions",
        number: 1,
        title: "Regions, region pairs, and availability zones",
        short: "Where Azure lives, and what protects you from a datacenter or a whole-region failure",
        definition: "A region is a geographic area containing one or more Azure datacenters. Availability zones are separate datacenters inside one region. A region pair is two regions in the same geography that are linked for disaster recovery.",
        analogy: "A bank. A region is a city where the bank operates. Availability zones are separate branches across that city, each with its own power and staff, so a fire at one branch doesn't close the others. A region pair is a sister city that holds backup copies of the records in case the whole first city is hit.",
        az900: "There are 60+ regions worldwide. You pick one for each resource based on **how close it is to your users** (lower latency), **data residency laws**, **which services are available there**, and **price**.\n\n**Availability zones** are at least 3 separate zones per supported region, each with independent power, cooling, and networking. They protect you from a *datacenter* failure.\n\n**Region pairs** are usually at least 300 miles apart, such as East US paired with West US. Azure updates only one region in a pair at a time and prioritizes restoring one of the pair after a large outage. They protect you from a *whole-region* disaster.",
        az104: "Not every region supports zones, and not every service is available in every region, so check before you design. You'll choose zones when deploying VMs in Week 16.",
        examTrap: {
          title: "Zones protect a datacenter; region pairs protect a region",
          text: "Availability zones protect against a **datacenter** failure, while region pairs protect against a **regional** disaster. Also, a few regions, such as Brazil South, are paired one-way."
        },
        deeperTitle: "A region pair does not copy your data on its own",
        deeper: "A region pair doesn't copy your data on its own. You have to set up replication or backups to the paired region yourself, which we'll cover in Weeks 8 and 22.",
        diagram: "regions-az-pairs",
        practiceIds: ["check-regions"]
      },
      {
        id: "resource-groups",
        number: 2,
        title: "Resources and resource groups",
        short: "The things you create, and the folder that holds them",
        definition: "A resource is any single thing you create in Azure, like a VM, a storage account, or a database. A resource group is a logical container that holds related resources so you can manage them together.",
        analogy: "A project folder on your computer. Each file is a resource. You put all the files for one project in one folder, and when the project is over, you delete the folder and everything inside goes with it.",
        az900: "Every resource must belong to **exactly one** resource group.\n\nResource groups **can't be nested** inside each other.\n\nYou group resources that share a **lifecycle**, meaning things that get created, updated, and deleted together, such as everything for one app or one environment.\n\nPermissions and policies applied to a resource group are **inherited** by every resource inside it.",
        az104: "Deleting a resource group deletes **everything inside it**. That makes it your best cleanup tool for labs: put everything in `az-study`, then delete the group when you're done, and nothing is left billing you. You can move most resources between groups, but not all, and moving one doesn't change its region.",
        examTrap: {
          title: "A group's location is only its metadata, and a move does not change region",
          text: "A resource group has its own location, but that's only where its *metadata* (the information describing the group) is stored. The resources inside can be in **different regions**. For example, a group stored in East US can hold a VM in West Europe.\n\n**Exam trap:** \"Moving a resource to another resource group moves it to that group's region.\" That's false. The region never changes."
        },
        deeperTitle: "Moving resources between groups, explained",
        deeper: "**What a move actually changes.** A resource group is just a label for organizing things, like the folder from our analogy. Moving a resource changes which folder it's listed in. The resource doesn't physically go anywhere, so a VM in West Europe stays in West Europe. If you need it in a different *region*, that's a separate, harder job: you usually recreate or redeploy it there, for example with Azure Resource Mover.\n\n**Why some resources can't move.** Some resources are tightly tied to other resources or to their location, so Azure blocks or restricts moving them. For example:\n- Some networking pieces, such as certain VPN Gateway setups.\n- Resources that depend on each other usually have to move **together**. A VM, its disk, and its network card should go as a set.\n- Some services simply don't support moving at all. Microsoft keeps a [list of which resources support moving](https://learn.microsoft.com/azure/azure-resource-manager/management/move-support-resources).\n\n**What happens during a move.** Both the source group and the destination group are **locked** while it runs, so you can't add, update, or delete anything in them until it finishes, though the resources keep running. Afterward the resource gets a **new resource ID**, because the ID includes the group name. Scripts that pointed to the old ID will need updating.\n\nOne nuance on Reader access: Reader lets a colleague *see* the database resource and its settings, but not necessarily the data inside it, which is controlled separately. We'll dig into that in Week 4.",
        diagram: "resource-group-regions",
        practiceIds: ["check-rg-reader", "check-rg-move"]
      },
      {
        id: "subscriptions",
        number: 3,
        title: "Subscriptions and management groups",
        short: "The billing boundary, and the layer that sets rules for many subscriptions at once",
        definition: "A subscription is the billing and access boundary that holds your resource groups. A management group is a container above subscriptions, so you can apply rules and permissions to many subscriptions at once.",
        analogy: "A company. Each department has its own budget account, and that's a subscription. Its projects inside are resource groups. Head office, which sets rules for every department at once, is the management group.",
        az900: "The hierarchy goes from top to bottom like this:\n- **Management groups** hold subscriptions, and they can be nested up to 6 levels deep, not counting the root group at the top.\n- **Subscriptions** each have their own bill and their own limits. Companies often split them by environment (dev and prod) or by department.\n- **Resource groups** sit inside a subscription.\n- **Resources** sit inside a resource group.\n\nSettings applied at a higher level **flow down** to everything below it.",
        az104: "Your free account comes with **one subscription**, and every resource you create bills to it. Each subscription trusts exactly **one Microsoft Entra ID tenant** (your organization's directory of users), which we'll cover next week. Subscriptions also have **quotas**, such as how many CPU cores you can use per region, and you may hit them in labs.",
        examTrap: {
          title: "Resource groups can't be nested; management groups can",
          text: "Resource groups **can't** be nested, but management groups **can**. The exam mixes these up on purpose. Also, a resource group belongs to exactly one subscription."
        },
        deeperTitle: "The school picture, and what each level is for",
        deeper: "Think of a school. A school district runs several schools. Each school has its own budget, and the classrooms sit inside the schools. Inside each classroom are desks and computers.\n\n- **Resources** are the desks and computers, the actual things you use.\n- **Resource groups** are the classrooms. They hold related things together.\n- **Subscriptions** are the schools. Each one has its **own bill**, so everything in that school is charged to that school's budget.\n- **Management groups** are the district office. They don't hold desks or classrooms themselves. They hold *schools*, so they can set one rule for all of them.\n\n%%DIAGRAM school-hierarchy%%\n\n**Why the district office matters:** if the district says \"no phones in class\", it says it once and every school follows it automatically. That's the point of a management group. You apply a rule once at the top and it flows down to every subscription, resource group, and resource under it, instead of repeating it 40 times.\n\nThe hierarchy is **Management groups > Subscriptions > Resource groups > Resources**. Permissions and policies aren't reserved for management groups. You can apply them at **any** of the four levels, and they flow down from wherever you set them. What's special about each level is this:\n\n- **Management group:** applies rules to *many subscriptions* at once. It has no bill of its own.\n- **Subscription:** this is where **billing** and **quotas** (limits like how many CPU cores you can use) live, and it's also an access boundary.\n- **Resource group:** groups resources that share a **lifecycle**, so they get created and deleted together.\n- **Resource:** the actual thing, like a VM.\n\nAn Azure subscription *is* tied to payment, since it's the account your Azure usage gets billed to, but it's more than a payment plan. It's also a **container** that holds your resource groups, and a **boundary** for who can access what and how much you can create. A SuperGrok subscription just unlocks features. An Azure subscription is closer to \"School A's budget account plus the school building itself.\"\n\n**What companies do instead of nesting resource groups:**\n- **Naming conventions:** for example `rg-shop-prod-web` and `rg-shop-prod-data`, so related groups sort together.\n- **Tags:** labels like `Project: Shop` or `Env: Prod` that you can filter and report costs by, across many resource groups. We'll cover these in Week 5.\n- **Splitting into more subscriptions**, if a project is really large.\n\n**How nesting management groups works:**\n\n%%DIAGRAM mg-nesting%%\n\n- A rule on **Corp**, such as \"Europe only\", reaches all three subscriptions under it. It doesn't reach **Sandbox**.\n- A stricter rule on **Production**, such as \"VMs must be backed up\", reaches only the prod subscriptions.\n- **Sandbox** stays loose so people can experiment.\n\nYou can nest up to **6 levels** below the root, and each management group or subscription has exactly **one parent**. In the portal, you search for **Management groups**, click **Create**, then use **Move** to place subscriptions or other management groups under it.\n\n**Least privilege:** give only the access someone needs, at the narrowest level that works. Access at the subscription level would let someone see *everything* in the subscription. For one project, give access at the **resource group** level.",
        practiceIds: ["check-mg-rule", "check-school-inherit", "check-corp-rule"]
      }
    ],

    practice: [
      {
        id: "check-regions",
        topicId: "regions",
        kind: "check",
        title: "Check question",
        prompt: "A company's app runs in one region across three availability zones. An earthquake knocks out the whole region. Is the app still up? What should they have added?",
        input: "written",
        rubric: {
          groups: [
            ["down", "goes down", "not up", "no", "fails", "outage", "unavailable", "offline"],
            ["region pair", "paired region", "sister", "another region", "second region", "disaster recovery"]
          ],
          correctAt: 2,
          partialAt: 1
        },
        lookingFor: "The app goes down, because all three zones are in the region that failed, and a deployment in the paired region is what would have kept it running. A region pair doesn't copy your data on its own — you have to set up replication or backups to the paired region yourself.",
        feedback: "Correct. The app goes down, because all three zones are in the region that failed, and a deployment in the paired region is what would have kept it running. One nuance: a region pair doesn't copy your data on its own. You have to set up replication or backups to the paired region yourself, which we'll cover in Weeks 8 and 22."
      },
      {
        id: "check-rg-reader",
        topicId: "resource-groups",
        kind: "check",
        title: "Check question",
        prompt: "You put a web app, its database, and its storage account in one resource group, and you give a colleague Reader access on that group. Can they see the database? And what happens to the storage account if someone deletes the resource group?",
        input: "written",
        rubric: {
          groups: [
            ["yes", "can see", "can read", "inherited", "inherit", "they can"],
            ["deleted", "deletes", "everything inside", "gone", "removed"]
          ],
          correctAt: 2,
          partialAt: 1
        },
        lookingFor: "Yes: permissions on the group are inherited, so the colleague can see the database resource and its settings (not necessarily the data inside it). Deleting the resource group deletes everything inside it, including the storage account.",
        feedback: "Correct on both. One nuance: Reader lets your colleague *see* the database resource and its settings, but not necessarily the data inside it, which is controlled separately. We'll dig into that in Week 4. Deleting a resource group deletes everything inside it."
      },
      {
        id: "check-rg-move",
        topicId: "resource-groups",
        kind: "check",
        title: "Check question",
        prompt: "A VM sits in the group `rg-test` in East US. You move it to `rg-prod`, which is located in West US. Which region is the VM in now, and what else changed about it?",
        input: "written",
        rubric: {
          groups: [
            ["east us", "eastus", "stays", "still", "same region", "doesn't change", "does not change", "never changes"],
            ["resource id", "new id", "id would change", "id changes", "id includes"]
          ],
          correctAt: 2,
          partialAt: 1
        },
        lookingFor: "The VM stays in East US. It gets a new resource ID, because the ID includes the group name.",
        feedback: "Exactly right. The VM stays in East US and gets a new resource ID, and your reason for both was correct."
      },
      {
        id: "check-mg-rule",
        topicId: "subscriptions",
        kind: "check",
        title: "Check question",
        prompt: "A company has 40 subscriptions and wants a rule that says \"no resources outside Europe\" to apply to all of them. Where should they apply it, and why not on each subscription one by one?",
        input: "written",
        rubric: {
          groups: [
            ["management group", "management groups", "district"]
          ],
          correctAt: 1,
          partialAt: 1
        },
        lookingFor: "Apply it on a management group above those subscriptions. You apply a rule once at the top and it flows down to every subscription, resource group, and resource under it, instead of repeating it 40 times.",
        feedback: "You apply a rule once at the top — a management group — and it flows down to every subscription, resource group, and resource under it, instead of repeating it 40 times. That's the point of a management group."
      },
      {
        id: "check-school-inherit",
        topicId: "subscriptions",
        kind: "check",
        title: "Check question",
        prompt: "In the school picture, if the district office makes a rule, does Classroom 1 in School A have to follow it? Yes or no, and why?",
        input: "written",
        rubric: {
          groups: [
            ["yes"],
            ["flow", "inherit", "under", "district", "management", "down"]
          ],
          correctAt: 1,
          partialAt: 1
        },
        lookingFor: "Yes. Rules flow down through every level, and in Azure that's called inheritance.",
        feedback: "Correct. Rules flow down through every level, and in Azure that's called **inheritance**."
      },
      {
        id: "check-corp-rule",
        topicId: "subscriptions",
        kind: "check",
        title: "Check question",
        prompt: "In the management group diagram (Tenant Root Group, with Corp and Sandbox under it), someone adds the rule \"no public IP addresses\" to the **Corp** management group. Does `Experiments` follow it? Does `Shop-Dev`?",
        input: "written",
        rubric: {
          groups: [
            ["experiment", "sandbox", "does not", "doesn't", "no"],
            ["shop-dev", "shop dev", "non-prod", "nonprod", "yes", "does follow", "inherits"]
          ],
          correctAt: 2,
          partialAt: 1
        },
        lookingFor: "Experiments does not, because it sits under Sandbox, outside the Corp branch. Shop-Dev does, because it inherits the rule through Non-Production.",
        feedback: "Both correct. Experiments is outside the Corp branch, so the rule never reaches it. Shop-Dev inherits it through Non-Production, because rules flow down through every level in between."
      }
    ],

    quiz: {
      id: "week-2-scenarios",
      title: "Hierarchy scenarios",
      intro: "Answer each one. Short answers are fine, and you can also use the marked choices, which follow the instructor's official answers. These ten scenarios were given together in the subscriptions lesson.",
      questions: [
        {
          id: "w2q1",
          prompt: "A company wants its finance team to see separate bills for Marketing and Engineering. What should it create two of?",
          choices: [
            { id: "a", text: "Two resource groups", correct: false },
            { id: "b", text: "Two subscriptions", correct: true },
            { id: "c", text: "Two management groups", correct: false }
          ],
          written: { groups: [["subscription"]], correctAt: 1 },
          official: "Two subscriptions.",
          feedbackCorrect: "Correct. Subscriptions each have their own bill.",
          feedbackWrong: "It should create two **subscriptions**. Subscriptions each have their own bill, which is how finance would see Marketing and Engineering separately."
        },
        {
          id: "w2q2",
          prompt: "A web app, its database, and its storage all get deleted together when the project ends. Where should they live?",
          choices: [
            { id: "a", text: "In one resource group", correct: true },
            { id: "b", text: "In separate subscriptions, one per resource", correct: false },
            { id: "c", text: "Directly in a management group", correct: false }
          ],
          written: { groups: [["resource group"]], correctAt: 1 },
          official: "In a resource group (resources that share a lifecycle).",
          feedbackCorrect: "Correct. Group resources that share a lifecycle in a resource group.",
          feedbackWrong: "They should live in one **resource group**. You group resources that share a lifecycle, meaning things that get created, updated, and deleted together."
        },
        {
          id: "w2q3",
          prompt: "Security says no one may create VMs outside Europe, across all 30 subscriptions. At what level should that rule go?",
          choices: [
            { id: "a", text: "On each resource", correct: false },
            { id: "b", text: "On each subscription, one by one", correct: false },
            { id: "c", text: "On a management group", correct: true }
          ],
          written: { groups: [["management group"]], correctAt: 1 },
          official: "A management group.",
          feedbackCorrect: "Correct. Rules flow down, so a management-group rule applies to all the subscriptions under it.",
          feedbackWrong: "The rule should go at the **management group** level, so it applies to all 30 subscriptions at once instead of being set one by one."
        },
        {
          id: "w2q4",
          prompt: "A contractor should see only one project's resources, nothing else in the subscription. At what level do you give access?",
          choices: [
            { id: "a", text: "The subscription", correct: false },
            { id: "b", text: "The resource group for that project", correct: true },
            { id: "c", text: "The management group", correct: false }
          ],
          written: { groups: [["resource group"]], correctAt: 1, failIf: ["subscription level", "at the subscription", "on the subscription"] },
          official: "The resource group for that one project. That's least privilege.",
          feedbackCorrect: "Correct. Give access at the **resource group** level for that one project. That's the principle of **least privilege**: give only the access someone needs, at the narrowest level that works.",
          feedbackWrong: "Access at the subscription level would let the contractor see *everything* in the subscription. Give it at the **resource group** level for that one project. That's the principle of **least privilege**: give only the access someone needs, at the narrowest level that works. We'll go deep on this in Week 4."
        },
        {
          id: "w2q5",
          prompt: "A developer is given Contributor (permission to create and change things) on a subscription. Can they change a VM inside a resource group in that subscription? Why?",
          choices: [
            { id: "a", text: "No — they would need access on the VM itself.", correct: false },
            { id: "b", text: "Yes, because permissions flow down (inheritance).", correct: true }
          ],
          written: { groups: [["yes", "can"], ["inherit", "flow", "under", "down"]], correctAt: 1 },
          official: "Yes, because of inheritance: the VM sits under the subscription.",
          feedbackCorrect: "Correct. Resources are under the subscription, so they can change the VM by inheritance.",
          feedbackWrong: "Yes, they can. Permissions applied at the subscription flow down to the resource groups and resources inside it."
        },
        {
          id: "w2q6",
          prompt: "Can you put a resource group inside another resource group to organize a big project?",
          choices: [
            { id: "a", text: "Yes — resource groups can be nested.", correct: false },
            { id: "b", text: "No — resource groups can't be nested.", correct: true }
          ],
          written: { groups: [["no", "cannot", "can't", "can not"]], correctAt: 1 },
          official: "No. Resource groups can't be nested (management groups can).",
          feedbackCorrect: "Correct. Resource groups can't be nested. Management groups can.",
          feedbackWrong: "No. Resource groups **can't** be nested, but management groups **can**. Companies use naming conventions, tags, or more subscriptions instead of nesting resource groups."
        },
        {
          id: "w2q7",
          prompt: "A company wants Dev and Prod kept apart, with different quotas and separate costs. Should they use separate resource groups or separate subscriptions?",
          choices: [
            { id: "a", text: "Separate resource groups", correct: false },
            { id: "b", text: "Separate subscriptions", correct: true }
          ],
          written: { groups: [["subscription"]], correctAt: 1 },
          official: "Separate subscriptions.",
          feedbackCorrect: "Correct. Different bills and quotas live at the subscription level.",
          feedbackWrong: "They should use separate **subscriptions**. That's where billing and quotas live, and companies often split them by environment (dev and prod)."
        },
        {
          id: "w2q8",
          prompt: "Can one resource sit in two resource groups at the same time?",
          choices: [
            { id: "a", text: "Yes", correct: false },
            { id: "b", text: "No — every resource belongs to exactly one resource group.", correct: true }
          ],
          written: { groups: [["no", "exactly one", "only one", "cannot", "can't"]], correctAt: 1 },
          official: "No. Every resource must belong to exactly one resource group.",
          feedbackCorrect: "Correct. A resource can only be in one resource group.",
          feedbackWrong: "No. Every resource must belong to **exactly one** resource group."
        },
        {
          id: "w2q9",
          prompt: "A management group has a rule \"require a tag called CostCenter\". Someone creates a new subscription under it. Does the rule apply to it automatically?",
          choices: [
            { id: "a", text: "Yes", correct: true },
            { id: "b", text: "No — you have to add the rule again on the new subscription.", correct: false }
          ],
          written: { groups: [["yes", "automatically", "flow", "inherit"]], correctAt: 1 },
          official: "Yes, automatically.",
          feedbackCorrect: "Correct. The rule applies automatically because settings flow down.",
          feedbackWrong: "Yes. Settings applied at a higher level flow down to everything below it, including a new subscription created under that management group."
        },
        {
          id: "w2q10",
          prompt: "Which level actually receives the bill: the management group, the subscription, or the resource group?",
          choices: [
            { id: "a", text: "The management group", correct: false },
            { id: "b", text: "The subscription", correct: true },
            { id: "c", text: "The resource group", correct: false }
          ],
          written: { groups: [["subscription"]], correctAt: 1 },
          official: "The subscription.",
          feedbackCorrect: "Correct. The subscription is where billing lives. A management group has no bill of its own.",
          feedbackWrong: "The **subscription** receives the bill. A management group has no bill of its own."
        }
      ]
    },
    labNote: {
      title: "Week 2 lab",
      intro: "The original course site does not include a Week 2 lab page. During the subscriptions lesson, the instructor did give these steps:",
      text: "Create the `az-study` resource group, open Cloud Shell (the command-line terminal built into the portal, the `>_` icon in the top bar), and run `az account show` and `az group list`.\n\nOnce you're signed in to the [Azure portal](https://portal.azure.com), the instructor also suggested this look-around, which creates nothing:\n\n1. Search for **Subscriptions** in the top bar. You'll see your one subscription, your \"school\".\n2. Search for **Management groups**. You'll see the **Tenant Root Group**, your \"district office\", with your subscription underneath it.\n3. Search for **Resource groups**. It's probably empty for now, meaning no classrooms yet. This week's lab creates your first one, `az-study`.\n\nThe instructor asked that you do it on your own computer, since your Azure account and login stay with you. When you finish, the original lesson said to tell the Study Director what you actually did. There is no extra lab write-up, troubleshooting guide, or mark in the source."
    },

    challenges: [
      {
        id: "w2-trap-zones-vs-pairs",
        kind: "trap",
        topicId: "regions",
        title: "Spot the exam trap",
        hook: "Datacenter failure or regional disaster?",
        body: "An app is deployed in one region across three availability zones. What does that protect against, and what would you need for a whole-region disaster?",
        choices: [
          { id: "a", text: "Availability zones already protect against a whole-region disaster, so the app would stay up.", correct: false },
          { id: "b", text: "Availability zones protect against a datacenter failure. Region pairs protect against a regional disaster.", correct: true }
        ],
        reveal: "Availability zones protect against a **datacenter** failure, while region pairs protect against a **regional** disaster. If an earthquake knocks out the whole region, all three zones go down with it. Also, a few regions, such as Brazil South, are paired one-way. And a region pair doesn't copy your data on its own — you have to set up replication or backups to the paired region yourself."
      },
      {
        id: "w2-trap-rg-region",
        kind: "trap",
        topicId: "resource-groups",
        title: "Spot the exam trap",
        hook: "Does a group's location move its resources?",
        body: "A resource group is stored in East US and holds a VM in West Europe. Is that allowed? If you later move the VM into a group whose location is West US, does the VM change region?",
        choices: [
          { id: "a", text: "No, every resource must sit in the same region as its group. After the move, the VM would be in West US.", correct: false },
          { id: "b", text: "Yes, it's allowed: the group's location is only where its metadata is stored. After the move, the VM is still in West Europe — the region never changes.", correct: true }
        ],
        reveal: "A resource group has its own location, but that's only where its *metadata* is stored. The resources inside can be in **different regions**. For example, a group stored in East US can hold a VM in West Europe. \"Moving a resource to another resource group moves it to that group's region\" is false. The region never changes."
      },
      {
        id: "w2-trap-nesting",
        kind: "trap",
        topicId: "subscriptions",
        title: "Spot the exam trap",
        hook: "What can be nested?",
        body: "Can you nest resource groups? Can you nest management groups?",
        choices: [
          { id: "a", text: "Resource groups can be nested; management groups cannot.", correct: false },
          { id: "b", text: "Both can be nested.", correct: false },
          { id: "c", text: "Resource groups can't be nested, but management groups can (up to 6 levels below the root).", correct: true }
        ],
        reveal: "Resource groups **can't** be nested, but management groups **can**. The exam mixes these up on purpose. Also, a resource group belongs to exactly one subscription, and every resource belongs to exactly one resource group."
      },
      {
        id: "w2-trap-least-privilege",
        kind: "trap",
        topicId: "subscriptions",
        title: "Spot the exam trap",
        hook: "Access for one project only",
        body: "A contractor should see only one project's resources, nothing else in the subscription. If you grant access at the subscription level, is that enough — or too much?",
        choices: [
          { id: "a", text: "Subscription level is fine, because they will only open the one project.", correct: false },
          { id: "b", text: "Too much. Give access at the resource group level for that project — least privilege.", correct: true }
        ],
        reveal: "Access at the subscription level would let the contractor see *everything* in the subscription. Give it at the **resource group** level for that one project. That's the principle of **least privilege**: give only the access someone needs, at the narrowest level that works."
      },
      {
        id: "w2-trap-corp-rule",
        kind: "trap",
        topicId: "subscriptions",
        title: "Spot the exam trap",
        hook: "A rule on Corp",
        body: "In the nesting diagram, someone adds \"no public IP addresses\" to the Corp management group. What happens to Experiments and to Shop-Dev?",
        choices: [
          { id: "a", text: "Both follow it, because everything sits under the Tenant Root Group.", correct: false },
          { id: "b", text: "Experiments does not (it's under Sandbox). Shop-Dev does (it inherits through Non-Production).", correct: true },
          { id: "c", text: "Neither follows it, because the rule was not set on the subscriptions themselves.", correct: false }
        ],
        reveal: "Experiments is outside the Corp branch, so the rule never reaches it. Shop-Dev inherits it through Non-Production, because rules flow down through every level in between. A rule on Corp reaches the subscriptions under it, not Sandbox."
      },
      {
        id: "w2-portal-look",
        kind: "portal",
        topicId: "subscriptions",
        title: "What would you do in the portal?",
        hook: "Find your school and district office",
        body: "You're signed in to the Azure portal and want to see the hierarchy the school analogy describes, without creating anything yet. What should you search for?",
        choices: [
          { id: "a", text: "Only Virtual machines, then create a VM in East US.", correct: false },
          { id: "b", text: "Search for Subscriptions (your one \"school\"), Management groups (the Tenant Root Group, your \"district office\"), and Resource groups (probably empty until the lab creates az-study).", correct: true }
        ],
        reveal: "Once you're signed in to the Azure portal: 1. Search for **Subscriptions** in the top bar. You'll see your one subscription, your \"school\". 2. Search for **Management groups**. You'll see the **Tenant Root Group**, your \"district office\", with your subscription underneath it. 3. Search for **Resource groups**. It's probably empty for now, meaning no classrooms yet. This week's lab creates your first one, `az-study`. The instructor said it's better to do this on your own computer, and you won't create anything in this look-around."
      },
      {
        id: "w2-portal-cloud-shell",
        kind: "portal",
        topicId: "subscriptions",
        title: "What would you do in the portal?",
        hook: "The Week 2 lab steps the instructor actually gave",
        body: "The instructor asked you to do this week's lab on your own computer. What were the steps?",
        choices: [
          { id: "a", text: "Create several VMs in az-study and leave them running so you can practice later.", correct: false },
          { id: "b", text: "Create the az-study resource group, open Cloud Shell (the >_ icon in the top bar), and run az account show and az group list.", correct: true }
        ],
        reveal: "Create the `az-study` resource group, open Cloud Shell (the command-line terminal built into the portal, the `>_` icon in the top bar), and run `az account show` and `az group list`. Deleting a resource group later deletes everything inside it, which is why putting lab work in `az-study` is a useful cleanup tool — but this lab itself was only the group and those two commands."
      },
      {
        id: "w2-portal-move",
        kind: "portal",
        topicId: "resource-groups",
        title: "What would you do in the portal?",
        hook: "You need a VM in a different region",
        body: "A VM is in West Europe, listed in a resource group whose metadata is stored in East US. You want the VM itself in a different region. Is moving it to another resource group the way?",
        choices: [
          { id: "a", text: "Yes — move it to a group located in the target region, and the VM will follow.", correct: false },
          { id: "b", text: "No. Moving a resource only changes which group it's listed in. Changing region is a separate, harder job, for example with Azure Resource Mover.", correct: true }
        ],
        reveal: "A resource group is just a label for organizing things. Moving a resource changes which folder it's listed in. The resource doesn't physically go anywhere, so a VM in West Europe stays in West Europe. If you need it in a different *region*, that's a separate, harder job: you usually recreate or redeploy it there, for example with Azure Resource Mover. After a group-to-group move, the resource also gets a new resource ID, because the ID includes the group name."
      }
    ],
    officeHours: [
  {
    "topicId": "regions",
    "title": "Regions, region pairs, and availability zones",
    "messages": [
      {
        "role": "instructor",
        "time": "Monday, Nov 16, 2026, 5:02 PM (UTC+5)",
        "markdown": "**Week 2, Topic 1: Regions, region pairs, and availability zones**\n\n**Definition:** A region is a geographic area containing one or more Azure datacenters. Availability zones are separate datacenters inside one region. A region pair is two regions in the same geography that are linked for disaster recovery.\n\n**Analogy:** A bank. A region is a city where the bank operates. Availability zones are separate branches across that city, each with its own power and staff, so a fire at one branch doesn't close the others. A region pair is a sister city that holds backup copies of the records in case the whole first city is hit.\n\n**AZ-900 level:**\n- There are 60+ regions worldwide. You pick one for each resource based on **how close it is to your users** (lower latency), **data residency laws**, **which services are available there**, and **price**.\n- **Availability zones** are at least 3 separate zones per supported region, each with independent power, cooling, and networking. They protect you from a *datacenter* failure.\n- **Region pairs** are usually at least 300 miles apart, such as East US paired with West US. Azure updates only one region in a pair at a time and prioritizes restoring one of the pair after a large outage. They protect you from a *whole-region* disaster.\n\n**AZ-104 level:** Not every region supports zones, and not every service is available in every region, so check before you design. You'll choose zones when deploying VMs in Week 16.\n\n**Exam trap:** Availability zones protect against a **datacenter** failure, while region pairs protect against a **regional** disaster. Also, a few regions, such as Brazil South, are paired one-way.\n\n**Check question:** A company's app runs in one region across three availability zones. An earthquake knocks out the whole region. Is the app still up? What should they have added?"
      },
      {
        "role": "learner",
        "time": "Monday, Nov 16, 2026, 8:26 PM (UTC+5)",
        "markdown": "operating across three availability zones in one regions means the use was prepared for datacenter failure prevention. whole region knocked out indicates a disaster and for disaster recovery, they should have added a sister city (from bank analogy) or region pair. in that case the sister city (paired region) would have kept copy of the data. Microsoft prioritizes mending one region.\nif my answer was correct, before proceeding to next topic. i would like an exam for the topics from previous week, please."
      },
      {
        "role": "instructor",
        "time": "Monday, Nov 16, 2026, 8:26 PM (UTC+5)",
        "markdown": "Correct. The app goes down, because all three zones are in the region that failed, and a deployment in the paired region is what would have kept it running. One nuance: a region pair doesn't copy your data on its own. You have to set up replication or backups to the paired region yourself, which we'll cover in Weeks 8 and 22.\n\n"
      }
    ]
  },
  {
    "topicId": "resource-groups",
    "title": "Resources and resource groups",
    "messages": [
      {
        "role": "instructor",
        "time": "Tuesday, Nov 17, 2026, 5:09 PM (UTC+5)",
        "markdown": "**Week 2, Topic 2: Resources and resource groups**\n\n**Definition:** A resource is any single thing you create in Azure, like a VM, a storage account, or a database. A resource group is a logical container that holds related resources so you can manage them together.\n\n**Analogy:** A project folder on your computer. Each file is a resource. You put all the files for one project in one folder, and when the project is over, you delete the folder and everything inside goes with it.\n\n**AZ-900 level:**\n- Every resource must belong to **exactly one** resource group.\n- Resource groups **can't be nested** inside each other.\n- You group resources that share a **lifecycle**, meaning things that get created, updated, and deleted together, such as everything for one app or one environment.\n- Permissions and policies applied to a resource group are **inherited** by every resource inside it.\n\n**AZ-104 level:** Deleting a resource group deletes **everything inside it**. That makes it your best cleanup tool for labs: put everything in `az-study`, then delete the group when you're done, and nothing is left billing you. You can move most resources between groups, but not all, and moving one doesn't change its region.\n\n**Exam trap:** A resource group has its own location, but that's only where its *metadata* (the information describing the group) is stored. The resources inside can be in **different regions**. For example, a group stored in East US can hold a VM in West Europe.\n\n**Check question:** You put a web app, its database, and its storage account in one resource group, and you give a colleague Reader access on that group. Can they see the database? And what happens to the storage account if someone deletes the resource group?"
      },
      {
        "role": "learner",
        "time": "Tuesday, Nov 17, 2026, 6:14 PM (UTC+5)",
        "markdown": "reading access to colleague is for resource group not the database but the permissions and policies are inherited by the resources inside. the colleague can read the database. deleting a resource deletes the resources inside it. this makes the best clean up tool. group resources that share a lifecycle and everything cleans up with nothing left to bill us further. \n\nif i am correct. explain this further, before going to next topic, \"You can move most resources between groups, but not all, and moving one doesn't change its region.\""
      },
      {
        "role": "instructor",
        "time": "Tuesday, Nov 17, 2026, 6:14 PM (UTC+5)",
        "markdown": "Correct on both. One nuance: Reader lets your colleague *see* the database resource and its settings, but not necessarily the data inside it, which is controlled separately. We'll dig into that in Week 4. (I'm reading \"deleting a resource\" as \"deleting a resource group\", which is right.)\n\n**Moving resources between groups, explained:**\n\n**What a move actually changes.** A resource group is just a label for organizing things, like the folder from our analogy. Moving a resource changes which folder it's listed in. The resource doesn't physically go anywhere, so a VM in West Europe stays in West Europe. If you need it in a different *region*, that's a separate, harder job: you usually recreate or redeploy it there, for example with Azure Resource Mover.\n\n**Why some resources can't move.** Some resources are tightly tied to other resources or to their location, so Azure blocks or restricts moving them. For example:\n- Some networking pieces, such as certain VPN Gateway setups.\n- Resources that depend on each other usually have to move **together**. A VM, its disk, and its network card should go as a set.\n- Some services simply don't support moving at all. Microsoft keeps a [list of which resources support moving](https://learn.microsoft.com/azure/azure-resource-manager/management/move-support-resources).\n\n**What happens during a move.** Both the source group and the destination group are **locked** while it runs, so you can't add, update, or delete anything in them until it finishes, though the resources keep running. Afterward the resource gets a **new resource ID**, because the ID includes the group name. Scripts that pointed to the old ID will need updating.\n\n**Exam trap:** \"Moving a resource to another resource group moves it to that group's region.\" That's false. The region never changes.\n\n**Check question:** A VM sits in the group `rg-test` in East US. You move it to `rg-prod`, which is located in West US. Which region is the VM in now, and what else changed about it?"
      },
      {
        "role": "learner",
        "time": "Tuesday, Nov 17, 2026, 6:20 PM (UTC+5)",
        "markdown": "resource group region can be different from resource's region, since its metadata is stored. the VM would still be in East US. The resource ID would change, since its in a new resource group and ID includes group name."
      },
      {
        "role": "instructor",
        "time": "Tuesday, Nov 17, 2026, 6:20 PM (UTC+5)",
        "markdown": "Exactly right. The VM stays in East US and gets a new resource ID, and your reason for both was correct.\n\n"
      }
    ]
  },
  {
    "topicId": "subscriptions",
    "title": "Subscriptions and management groups",
    "messages": [
      {
        "role": "instructor",
        "time": "Tuesday, Nov 17, 2026, 6:20 PM (UTC+5)",
        "markdown": "**Week 2, Topic 3: Subscriptions and management groups**\n\n**Definition:** A subscription is the billing and access boundary that holds your resource groups. A management group is a container above subscriptions, so you can apply rules and permissions to many subscriptions at once.\n\n**Analogy:** A company. Each department has its own budget account, and that's a subscription. Its projects inside are resource groups. Head office, which sets rules for every department at once, is the management group.\n\n**AZ-900 level:** The hierarchy goes from top to bottom like this:\n- **Management groups** hold subscriptions, and they can be nested up to 6 levels deep, not counting the root group at the top.\n- **Subscriptions** each have their own bill and their own limits. Companies often split them by environment (dev and prod) or by department.\n- **Resource groups** sit inside a subscription.\n- **Resources** sit inside a resource group.\n\nSettings applied at a higher level **flow down** to everything below it.\n\n**AZ-104 level:** Your free account comes with **one subscription**, and every resource you create bills to it. Each subscription trusts exactly **one Microsoft Entra ID tenant** (your organization's directory of users), which we'll cover next week. Subscriptions also have **quotas**, such as how many CPU cores you can use per region, and you may hit them in labs.\n\n**Exam trap:** Resource groups **can't** be nested, but management groups **can**. The exam mixes these up on purpose. Also, a resource group belongs to exactly one subscription.\n\n**Check question:** A company has 40 subscriptions and wants a rule that says \"no resources outside Europe\" to apply to all of them. Where should they apply it, and why not on each subscription one by one?"
      },
      {
        "role": "learner",
        "time": "Thursday, Nov 19, 2026, 5:15 PM (UTC+5)",
        "markdown": "i did not understand this at all. maybe u can show me create( hands on). i can login my account on ur computer and u can show me somehow?"
      },
      {
        "role": "instructor",
        "time": "Thursday, Nov 19, 2026, 5:15 PM (UTC+5)",
        "markdown": "No problem, let's try a different angle and break it into smaller pieces.\n\n**Think of a school.** A school district runs several schools. Each school has its own budget, and the classrooms sit inside the schools. Inside each classroom are desks and computers.\n\n- **Resources** are the desks and computers, the actual things you use.\n- **Resource groups** are the classrooms. They hold related things together.\n- **Subscriptions** are the schools. Each one has its **own bill**, so everything in that school is charged to that school's budget.\n- **Management groups** are the district office. They don't hold desks or classrooms themselves. They hold *schools*, so they can set one rule for all of them.\n\nHere's the same thing as a picture:\n\n```mermaid\ngraph TD\n    MG[\"Management group: district office\"] --> S1[\"Subscription: School A, own bill\"]\n    MG --> S2[\"Subscription: School B, own bill\"]\n    S1 --> RG1[\"Resource group: Classroom 1\"]\n    S1 --> RG2[\"Resource group: Classroom 2\"]\n    RG1 --> R1[\"Resource: VM\"]\n    RG1 --> R2[\"Resource: storage account\"]\n```\n\n**Why the district office matters:** if the district says \"no phones in class\", it says it once and every school follows it automatically. That's the point of a management group. You apply a rule once at the top and it flows down to every subscription, resource group, and resource under it, instead of repeating it 40 times.\n\nOn the hands-on idea, it's better if you do it on **your own computer**, since your Azure account and login stay with you, and clicking through it yourself is how it sticks. It's free and you won't create anything. Once you're signed in to the [Azure portal](https://portal.azure.com):\n1. Search for **Subscriptions** in the top bar. You'll see your one subscription, your \"school\".\n2. Search for **Management groups**. You'll see the **Tenant Root Group**, your \"district office\", with your subscription underneath it.\n3. Search for **Resource groups**. It's probably empty for now, meaning no classrooms yet. This week's lab creates your first one, `az-study`.\n\nIs your account working now? If it's still blocked, tell me what the error says and we'll sort that out first.\n\n**Check question (smaller this time):** In the school picture, if the district office makes a rule, does Classroom 1 in School A have to follow it? Yes or no, and why?"
      },
      {
        "role": "learner",
        "time": "Thursday, Nov 19, 2026, 5:22 PM (UTC+5)",
        "markdown": "Just to be clear, by subscription it doesn't mean payment or how we get a subscription to supergrok.\n\nyes classroom 1 has to follow it because district sets the rules and Classroom works under school and school works under district office."
      },
      {
        "role": "instructor",
        "time": "Thursday, Nov 19, 2026, 5:22 PM (UTC+5)",
        "markdown": "Correct. Rules flow down through every level, and in Azure that's called **inheritance**.\n\nOn subscriptions, it's partly what you're thinking. An Azure subscription *is* tied to payment, since it's the account your Azure usage gets billed to, but it's more than a payment plan. It's also a **container** that holds your resource groups, and a **boundary** for who can access what and how much you can create. A SuperGrok subscription just unlocks features. An Azure subscription is closer to \"School A's budget account plus the school building itself.\"\n\nNow go do the lab. Create the `az-study` resource group, open Cloud Shell (the command-line terminal built into the portal, the `>_` icon in the top bar), and run `az account show` and `az group list`. When you finish, tell the Study Director what you actually did."
      },
      {
        "role": "learner",
        "time": "Thursday, Nov 19, 2026, 5:34 PM (UTC+5)",
        "markdown": "to understand it correctly, subscriptions, just like resource groups, a logical container that oversees financial aspect of the resources. management groups are also logical container and they oversee permission and policy. it is just that there is heirarchy, and Management groups>Subscriptions>Resource groups>Resources?\nIf i get that correctly, give me several scenarios so that we leave no leaf upturned."
      },
      {
        "role": "instructor",
        "time": "Thursday, Nov 19, 2026, 5:34 PM (UTC+5)",
        "markdown": "The hierarchy is exactly right: **Management groups > Subscriptions > Resource groups > Resources**. One correction, though. Permissions and policies aren't reserved for management groups. You can apply them at **any** of the four levels, and they flow down from wherever you set them. What's special about each level is this:\n\n- **Management group:** applies rules to *many subscriptions* at once. It has no bill of its own.\n- **Subscription:** this is where **billing** and **quotas** (limits like how many CPU cores you can use) live, and it's also an access boundary.\n- **Resource group:** groups resources that share a **lifecycle**, so they get created and deleted together.\n- **Resource:** the actual thing, like a VM.\n\n**Scenarios. Answer each one in a line, and I'll mark them together:**\n\n1. A company wants its finance team to see separate bills for Marketing and Engineering. What should it create two of?\n2. A web app, its database, and its storage all get deleted together when the project ends. Where should they live?\n3. Security says no one may create VMs outside Europe, across all 30 subscriptions. At what level should that rule go?\n4. A contractor should see only one project's resources, nothing else in the subscription. At what level do you give access?\n5. A developer is given Contributor (permission to create and change things) on a subscription. Can they change a VM inside a resource group in that subscription? Why?\n6. Can you put a resource group inside another resource group to organize a big project?\n7. A company wants Dev and Prod kept apart, with different quotas and separate costs. Should they use separate resource groups or separate subscriptions?\n8. Can one resource sit in two resource groups at the same time?\n9. A management group has a rule \"require a tag called CostCenter\". Someone creates a new subscription under it. Does the rule apply to it automatically?\n10. Which level actually receives the bill: the management group, the subscription, or the resource group?"
      },
      {
        "role": "learner",
        "time": "Thursday, Nov 19, 2026, 5:47 PM (UTC+5)",
        "markdown": "1. Company will create two subscriptions for Marketing and Engineering.\n2. group resources that share lifecycle in resource groups.\n3. Rules flow down and at management level these rules will applied to all subs. no need to apply this rule on different subs individually.\n4. we give access at subscription level.\n5. Resources are UNDER subscription so they CAN change VM by the courtesy of inheritance\n6. no, resource groups cannot be tested. (though i would like to understand, what they do in that scenario. i did read, management groups can be nested but i would like to see how that entails or done).\n7. Keeping different bill tabs is done through subscriptions. so different subscriptions is the play here.\n8. resource can only be in one resource group.\n9. yes.\n10. subscription."
      },
      {
        "role": "instructor",
        "time": "Thursday, Nov 19, 2026, 5:47 PM (UTC+5)",
        "markdown": "**9 out of 10.** That's excellent.\n\n- **1, 2, 3, 5, 6, 7, 8, 9, 10:** all correct. (On 6, I'm reading \"tested\" as \"nested\".)\n- **4 is wrong.** Access at the subscription level would let the contractor see *everything* in the subscription. Give it at the **resource group** level for that one project. That's the principle of **least privilege**: give only the access someone needs, at the narrowest level that works. We'll go deep on this in Week 4.\n\n**What companies do instead of nesting resource groups:**\n- **Naming conventions:** for example `rg-shop-prod-web` and `rg-shop-prod-data`, so related groups sort together.\n- **Tags:** labels like `Project: Shop` or `Env: Prod` that you can filter and report costs by, across many resource groups. We'll cover these in Week 5.\n- **Splitting into more subscriptions**, if a project is really large.\n\n**How nesting management groups works:**\n\n```mermaid\ngraph TD\n    Root[\"Tenant Root Group\"] --> Corp[\"MG: Corp\"]\n    Root --> Sandbox[\"MG: Sandbox\"]\n    Corp --> Prod[\"MG: Production\"]\n    Corp --> NonProd[\"MG: Non-Production\"]\n    Prod --> S1[\"Sub: Shop-Prod\"]\n    Prod --> S2[\"Sub: HR-Prod\"]\n    NonProd --> S3[\"Sub: Shop-Dev\"]\n    Sandbox --> S4[\"Sub: Experiments\"]\n```\n\n- A rule on **Corp**, such as \"Europe only\", reaches all three subscriptions under it. It doesn't reach **Sandbox**.\n- A stricter rule on **Production**, such as \"VMs must be backed up\", reaches only the prod subscriptions.\n- **Sandbox** stays loose so people can experiment.\n\nYou can nest up to **6 levels** below the root, and each management group or subscription has exactly **one parent**. In the portal, you search for **Management groups**, click **Create**, then use **Move** to place subscriptions or other management groups under it.\n\n**Check question:** In the diagram above, someone adds the rule \"no public IP addresses\" to the **Corp** management group. Does `Experiments` follow it? Does `Shop-Dev`?"
      },
      {
        "role": "learner",
        "time": "Thursday, Nov 19, 2026, 5:52 PM (UTC+5)",
        "markdown": "Sub: Experiments does not since it is under Sandbox which is under Root Group. Sub: Shop-Dev will follow since, it is indirectly inheriting from Corp"
      },
      {
        "role": "instructor",
        "time": "Thursday, Nov 19, 2026, 5:52 PM (UTC+5)",
        "markdown": "Both correct. Experiments is outside the Corp branch, so the rule never reaches it. Shop-Dev inherits it through Non-Production, because rules flow down through every level in between.\n\nThat finishes Week 2's theory. Your answers on the hierarchy were solid. The one thing to remember is **least privilege**: give access at the narrowest level that works.\n\nNow go do the lab. Create the `az-study` resource group, open Cloud Shell, and run `az account show` and `az group list`. When you finish, tell the Study Director what you actually did."
      }
    ]
  }
]
  });
})();
