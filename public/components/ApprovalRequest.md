# ApprovalRequest

> A decision an agent can’t make alone: what it wants to do, how risky it is and the facts to check, then Deny, Always allow or Allow once. Once answered, the buttons give way to the outcome.

## When to use

**Use it when** an agent wants to do something consequential that a person should read before allowing: an amount, an account, a deletion.

**Try instead:** Tool Call's Approval state for a quick yes/no on one step inside a running thread; Modal (Destructive) for a person's own irreversible action.

## Import

```tsx
import { ApprovalRequest } from '@anm/design-system'
```

Styles, once per app: `@import '@anm/design-system/theme.css';` after `@import 'tailwindcss';` in the app's CSS (Tailwind v4), or `import '@anm/design-system/styles.css'` without Tailwind. See USING.md.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `title` | `string` | yes | What the agent wants to do: "Refund 3 invoices". |
| `overline` | `string` | no | Which agent, and where: "Billing agent · Account 4021". |
| `description` | `string` | no | One line of context. |
| `risk` | `'low' \| 'high'` | no | `high` turns the Tag red, shows `warning` and hides Always allow. |
| `warning` | `string` | no | What can't be undone, shown with high risk: "Deleted reports can't be recovered." |
| `details` | `ApprovalDetail[]` | no | The facts to read before deciding, as label and value rows. |
| `expiry` | `string` | no | Shown with a timer while pending: "Expires in 9 min". |
| `allowAlways` | `boolean` | no | Offer Always allow (low risk only). Default true. |
| `status` | `ApprovalStatus` | no | Controlled status. Leave unset to let the card track the decision itself. |
| `defaultStatus` | `ApprovalStatus` | no |  |
| `decidedAt` | `string` | no | When the decision was made, shown after the outcome: "9:44 AM". |
| `onApprove` | `(scope: 'once' \| 'always') => void` | no | Called with the scope the person chose. |
| `onDeny` | `() => void` | no |  |
| `icon` | `ReactNode` | no | Replaces the shield in the app tile. |
| `className` | `string` | no |  |

## Keyboard & accessibility

| Key | Does |
|---|---|
| Tab | Moves through Deny, Always allow and Allow once |
| Enter / Space | Makes the decision |

An article named by its title. Risk is a word on a Tag, not only a colour. After a decision, focus moves to the outcome line, a status region, so the result is announced.

## Design notes (from Figma)

Why — Tool Call’s Approval state is for one step inside a running thread; this card is for a consequential action that needs reading first (an amount, an account, what can’t be undone), often asked outside the chat: an inbox, a notification, a queue. Risk is stated in words on a Tag, not by colour alone. High risk adds the warning line and drops Always allow, so an irreversible action is approved one at a time. Deny is never the Primary, and the outcome replaces the buttons in place, so the record stays where the question was.

## Links

- Storybook: https://aangnm.github.io/anm-design-system/?path=/docs/ai-approval-request--docs
- Figma: https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id=2905-539 (Approval Request, AI page)
- Source: https://github.com/aangnm/anm-design-system/blob/main/src/components/ApprovalRequest/ApprovalRequest.tsx
