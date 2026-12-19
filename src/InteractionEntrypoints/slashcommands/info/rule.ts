import { ApplicationCommandOptionType } from "discord.js";
import { EmbedBuilder } from "@discordjs/builders";
import Fuse from "fuse.js";
import { CommandError } from "../../../Configuration/definitions";
import { SlashCommand } from "../../../Structures/EntrypointSlashCommand";

class Rule {
  static ruleNum = 0;
  text: string;
  num: number;
  constructor(
    public rule: string,
    public description: string,
    public category: string,
  ) {
    this.text = `**${rule}**\n${description}`;
    this.num = ++Rule.ruleNum;
  }
  send(ctx: typeof command.ContextType) {
    const embed = new EmbedBuilder()
      .setColor(0xe6fafc)
      .setTitle(`Rule ${this.num}`)
      .setDescription(this.text)
      .setFooter({ text: this.category });
    return ctx.send({ embeds: [embed.toJSON()] });
  }
}
const rules = [
  new Rule(
    "Per Discord's Terms of Service, you must be 13 or older to be in this server",
    "Any user found to be below the age of 13 will be banned and may rejoin once they turn 13.",
    "Rule Break Category: TOS Breach — Underage User",
  ),
  new Rule(
    "Bigotry, fascism or any prejudiced behavior (such as racism, sexism, homophobia, transphobia, etc.) is not allowed in this server",
    "Respect for other people has nothing to do with politics or opinion, and those who break this rule will be banned.",
    "Rule Break Category: Hostile Presence — Outspoken Bigotry",
  ),
  new Rule(
    "No NSFW content or messages", 
    "Popular phrases or terms related to media that is NSFW in origin, such as fanfiction with explicit content, will be blocked through the Automod — do not attempt to circumvent banned terms. Breaking this rule will ensue a timeout, and relapsing will often warrant a ban.", 
    "Rule Break Category: Hostile Presence — Explicit/Sensitive Content",
  ),
  new Rule(
    "No use of slurs, regardless of the context", 
    "This includes implied or deliberately misspelled slurs, as well as using fonts or alternative characters. After a Staff member analyses the context of the message, slurs sent with a clear bigoted intent of insulting others may warrant an immediate ban from the server.", 
    "Rule Break Category: Hostile Presence — Outspoken Bigotry",
  ),
  new Rule(
    "No scams or malicious links", 
    "Nobody in this server is interested in crypto offers or free money from Mr Beast. Please open a ticket first in <#1214992264829599754> if you wish to share a link that others might be interested in or if you suspect a member from this server is trying to scam you in DMs. Ticket selling scammers will be banned and reported to Discord.", 
    "Rule Break Category: TOS Breach — Scam/Self-Promotion/Hacked Account",
  ),
  new Rule(
    "No trolling", 
    "Staff is liable to consider as \"Trolls\" newer members of the server caught trying to purposely disrupt conversations, cause drama or emotionally shock bystanders for their own entertainment, banning them on a first offense. This includes creating or sharing fake band leaks for the purpose of tricking server members.", 
    "Rule Break Category: Hostile Presence — Trolling",
  ),
  new Rule(
    "No spamming", 
    "Sending too many similar messages or medias (to the point they might hinder the proper use of a channel) under a short amount of time, individually or collectively, will be counted as spamming. Spamming is liable to be reprimanded by Staff first and result in a short timeout if you refuse to stop spamming at their request.", 
    "Rule Break Category: Chat Interference — Non-troll Spam",
  ),
  new Rule(
    "No venting", 
    "For the safety of our member base, discussions that could prompt strong reactions of worry and anguish on bystanders will be deleted or redirected at Staff's discretion — as much as we try to be welcoming to anyone facing hardships, public text channels are not an ideal space to talk in depth about our emotional struggles.\n\nFor emergencies or general advice, we recommend reading through our <#506685658899808266> channel and reaching out to a mental health professional, trusted adult or close loved ones.",
    "Rule Break Category: Chat Interference — Venting",
  ),
  new Rule(
    "AI generated content is liable to be reprimanded by moderation", 
    "Creations powered by Generative AI are explicitly forbidden under our \"Clique Art & Creations\" category.\n\nAnywhere else in the server, Gen AI content can be prone to deletion if the Staff Team deems it unfit for the community.",
    "Rule Break Category: Uncivil Behavior — Generative AI Nuisance",
  ),
  new Rule(
    "Do not intentionally start arguments or cause public drama",
    "Keep things friendly in chat. Civil discussions or disagreements are ok, as long as they are kept respectful. Only contact a moderator once interactions become disrespectful and hostile.\n\nThis includes music elitism — we will interfere once members start bullying or criticizing others for their music taste.",
    "Rule Break Category: Uncivil Behavior — Antagonism",
  ),
  new Rule(
    "Do not share, offer to share or ask for any leaked or paywalled band material",
    "This includes any not yet released band media such as links, audio, videos, images, etc.",
    "Rule Break Category: TOS Breach",
  ),
  new Rule(
    "Do not impersonate other server members, staff, band members or crew",
    "More specifically, do not purposefully change your entire profile and mannerisms with the goal of tricking other members, whether maliciously or as a joke. Using matching avatars or usernames with other members is ok.",
    "Rule Break Category: Chat Interference — Impersonation",
  ),
  new Rule(
    "Do not use an alternate or secondary account in the server, unless permitted by Staff first",
    "You may only have one account on the server at a time. You may not *under any circumstances* join on another account if you are muted, warned, or have any other actions taken against you. This will result in a permanent ban against you.\n\nAttempts to circumvent bans are forbidden — please visit our [Ban Appeals Portal](https://bans.discordclique.com/) if you wish to contact Staff.",
    "Rule Break Category: Defiance — Penalty Circumvention",
  ),
  new Rule(
    "Do not advertise, promote or offer to DM links to other Discord servers or social media groups.",
    "Our Automod settings will automatically block any Discord server links shared. Joining solely to advertise them (or other social media groups) in any other way is explicitly forbidden.\n\n(If you find friends on the server and want to invite them to a friend group, DM them!)",
    "Rule Break Category: TOS Breach — Scam/Self-Promotion/Hacked Account",
  ),
  new Rule(
    "Make sure to direct content to their appropriate channels and follow channel-specific rules",
    "i.e. stay on topic and chat in our general channels appropriately, keep bot use in ⁠⁠⁠<#940341308696965120>, memes in ⁠<#470335805697556480>, etc. Some channels such as ⁠<#940390987841302598> and ⁠<#480934371126280202> have their own guidelines and requirements, please check their channel descriptions for more info.",
    "Rule Break Category: Chat Interference — Off-topic Content",
  ),
  new Rule(
    "Staff will take action on confirmed instances of direct harassment, threatening behavior and predatory conduct, regardless of where they take place.",
    "While you should always report this kind of behavior, Staff won't step in to manage personal drama that does not break Server Rules or Discord's TOS.",
    "Rule Break Category: Hostile Presence — Targeted Harassment",
  ),
];

const options = {
  shouldSort: true,
  includeScore: true,
  threshold: 0.6,
  location: 0,
  distance: 100,
  minMatchCharLength: 1,
  keys: ["rule"],
};
const fuse = new Fuse(rules, options);

const command = new SlashCommand({
  description: "Displays a server rule",
  options: [
    {
      name: "rule",
      description: "A rule to search for, or a rule number",
      required: true,
      type: ApplicationCommandOptionType.String,
    },
  ],
});

command.setHandler(async (ctx) => {
  const { rule } = ctx.opts;

  const ruleNum = Number(rule);
  if (Number.isNaN(ruleNum)) {
    const results = fuse.search(rule);
    if (results.length === 0) throw new CommandError("Rule not found");
    results[0].item.send(ctx);
  } else {
    const rule = rules[ruleNum - 1];
    if (!rule) throw new CommandError("Rule not found");
    rule.send(ctx);
  }
});

export default command;
