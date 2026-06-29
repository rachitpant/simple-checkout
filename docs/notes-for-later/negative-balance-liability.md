The financial liability is already correctly set to Stripe. This is just a legal confirmation that you understand the operational framework, not a transfer of financial risk to you.


Negative balance liability
Review and acknowledge your risk responsibilities and liability.
Your responsibilities:
Liability for seller losses
You’ll be liable for seller losses. Stripe will hold reserves on your account to cover the total value of negative account balances.
Onboarding and compliance
You’ll review each seller to ensure they’re not operating in a restricted business category or selling restricted products. Learn more.
Risk underwriting
You’ll review the financial health and risk factors of sellers to determine whether you can cover anticipated losses or defaults.
Risk monitoring and detection
You’ll have systems in place to monitor risk and identify sellers that are likely to encounter losses or are susceptible to fraud.
Risk actions to mitigate losses
You’ll use the tools provided by Stripe—at your own discretion, to mitigate losses while minimizing disruption to seller businesses.
Seller communication
You’ll notify connected accounts when they’ve been actioned due to risk and fraud prevention or mitigation.
Seller remediation
You’ll collect any information required to return actioned sellers to a healthy account status.
Support for payment and risk inquiries
You'll provide support to sellers, educate them on your risk management processes, and guide them through remediation


Review and acknowledge your responsibility for collecting requirements using the Stripe API.
Seller communication
You'll notify sellers when their account is affected by risk and fraud prevention or mitigation.
Seller remediation
You'll collect any additional information required to support sellers. You can use Stripe-hosted onboarding or embedded onboarding components to collect information.


You're right to find it odd — and the screenshot explains why: "Ongoing seller compliance: Stripe" is already set to Stripe, meaning Stripe IS the one doing the compliance work. The acknowledgement is Stripe
saying "we're doing the work, but you need to confirm you have a thin communication layer on top."

The two things they actually want from you:

Seller communication — When Stripe restricts or flags a restaurant's account, Stripe emails them directly. But since the restaurant knows you (Growdaddy), not Stripe, some will forward that email to you
confused. The acknowledgement means you agree to forward/relay those alerts — which in practice means showing account status in the restaurant admin panel (the embedded components already do this via the
notification_banner component).

Seller remediation — When a restaurant needs to submit more info, you provide a way for them to do it. The acknowledgement literally says: "You can use Stripe-hosted onboarding or embedded onboarding
components to collect information" — which is exactly what you're already building (the AccountLink flow + embedded components).

So you're not taking on new work — you've already satisfied both requirements by:
1. Having embedded notification_banner in the restaurant admin panel
2. Having the AccountLink onboarding flow that Stripe can re-trigger when needed

The acknowledgement is essentially a legal checkbox confirming the architecture you've already built. Done, and nothing changes operationally.