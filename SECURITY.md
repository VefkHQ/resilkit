# Vulnerability disclosure policy

- Organisation: VEFK HQ
- Effective date: 2026-12-23
- Version: 1.0

## 1. Our commitment

VEFK HQ takes the security of its products seriously. If you find a possible security problem, please tell us. We review every report, work with the reporter where needed, and fix confirmed vulnerabilities as quickly as we can.

## 2. Scope

In scope: resilkit, the latest version on the main branch

Reports about versions that are no longer supported are welcome too. Problems in a third-party component of our product can be reported to us; we pass them on to its maintainer.

Not authorised under this policy: testing systems that VEFK HQ does not own or control, physical attacks, and social engineering of our staff.

## 3. How to report

Use the [private report form](https://github.com/VefkHQ/resilkit/security/advisories/new) of this repository, or send an email to <collaboration@vefkmedia.com>, in English or Turkish. Please do not open an issue for it.

Please include:

- the product and version
- what the problem is and what an attacker could do with it
- the steps to reproduce it
- how we can reach you (you may stay anonymous, but then we cannot ask questions or send updates)

Send only the personal data that is needed. Please do not send data of other people.

## 4. Rules for testing

- Do only what is needed to show the vulnerability.
- Do not access, change, delete or copy data that is not yours. If you reach such data by accident, stop and tell us.
- Do not disrupt our services, and do not run denial-of-service tests.
- Do not publish details before we have agreed on a date with you.

## 5. What you can expect from us

| Step | Our target |
| --- | --- |
| We confirm that we received your report | within 7 days |
| First assessment | within 14 days |
| Status update | at least every 30 days until the case is closed |
| Fix or mitigation | within 90 days |

If we need more time, we tell you why and agree on a new date with you.

## 6. Legal notice

VEFK HQ will not take legal action against people who act in good faith and make an effort to follow this policy. We consider research that follows it to be authorised.

This covers only our own systems and our own claims. It does not release anyone from the law or from the rights of third parties.

## 7. Publication

We publish an advisory after a fix or mitigation is available and users had a reasonable time to apply it. Where necessary we share information with suppliers, security incident response teams and authorities. When a vulnerability is being exploited, this can go faster.

## 8. Recognition

With your consent we name you in the advisory. There is no right to a payment or reward.

## 9. Personal data

We treat your details as confidential and share them only where the law requires it. We process personal data in reports under the applicable data protection law.

---

Adapted from the [ENISA CVD policy template](https://www.enisa.europa.eu/sites/default/files/2026-10/Technical%20Advisory%20on%20security.txt%20CVD%20Policies%20and%20Security%20Advisories%20Public%20Consultation.pdf) (public consultation draft, October 2026), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Shortened and changed.
