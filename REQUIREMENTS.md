# Xzibit - Product Requirements

## What is Xzibit?

An AI-powered car design studio where enthusiasts customize their dream car through natural conversation. Instead of clicking through menus and color pickers, users simply tell the AI what they want and watch it happen.

---

## Requirements

### R1: 3D Car Visualization

**The system must render a 3D car model that users can view from any angle.**

#### Why
The core value proposition is *seeing* your dream car come to life. A 2D image doesn't cut it - enthusiasts want to inspect every angle, see how light plays off the body, imagine themselves walking around it in a showroom. 3D is non-negotiable for this experience.

#### What this means
- A Porsche 911 Turbo rendered in the browser
- User can rotate around the car (orbit controls)
- User can zoom in/out
- Renders in real-time (no waiting for images to generate)
- Works on modern desktop browsers

---

### R2: Premium Showroom Environment

**The car must be displayed in a visually appealing garage/showroom setting.**

#### Why
Context matters. A car floating in a void feels cheap and unfinished. A dark, polished showroom - like what you'd see at a Porsche dealership or auto show - makes the car feel desirable and worth customizing. We're selling a dream, and the environment is part of that dream.

#### What this means
- Dark, premium aesthetic (think luxury dealership at night)
- Reflective floor so the car has visual grounding
- Professional lighting that makes the car look good
- Environment reflections on the car's body (makes metallic paint pop)

---

### R3: AI Chat Interface

**Users must be able to communicate with an AI assistant through a chat interface.**

#### Why
This is our differentiator. Traditional car configurators are menu-driven - click body color, scroll through 47 options, click one. That's tedious. Natural language is faster and more intuitive: "Make it that dark green that Porsche used on the 90s 911s" is something a human understands immediately. Our AI should too.

#### What this means
- Chat panel visible alongside the 3D viewer
- User can type messages
- AI responds conversationally
- Message history is visible
- Feels like texting a knowledgeable friend, not talking to a robot

---

### R4: AI-Driven Modifications

**The AI must be able to modify the car's appearance based on user requests.**

#### Why
The chat isn't just for conversation - it's the primary control mechanism. When a user says "make it red," the car should turn red. This tight loop between language and visual feedback is the magic moment. It makes customization feel effortless and even fun.

#### What this means
- AI interprets user intent ("midnight blue" → specific hex color)
- Changes apply immediately to the 3D model
- AI confirms what it changed
- User can see cause and effect instantly

---

### R5: Body Color Customization

**Users must be able to change the car's body/paint color.**

#### Why
Color is the most impactful and personal customization choice. It's the first thing people notice about a car. Every enthusiast has opinions about color - "I'd never buy a red car" or "guards red is the only color for a 911." We must nail this.

#### What this means
- Any color is possible (not limited to a preset list)
- AI understands color names, descriptions, and references ("British racing green," "the same blue as a GT3 RS")
- Color applies to all body panels consistently
- Color change is instant, no loading

---

### R6: Paint Finish Customization

**Users must be able to change the paint finish (gloss, matte, metallic).**

#### Why
Finish dramatically changes how a color looks. A matte black 911 and a gloss black 911 are completely different vibes. Enthusiasts know this and have strong preferences. It's also relatively easy to implement since it's a material property, not geometry.

#### What this means
- Three finish options: gloss, matte, metallic
- AI understands finish terminology ("satin" → matte, "pearl" → metallic)
- Finish affects how light reflects off the car
- Finish change is instant

---

### R7: Wheel Color Customization

**Users must be able to change the wheel color.**

#### Why
Wheels are the second most impactful visual element after body color. The contrast (or harmony) between wheel color and body color defines the car's character. Black wheels on a white car? Clean. Gold wheels on a dark green car? Classic. Users need this control.

#### What this means
- Wheel color can be any color
- AI understands wheel color requests
- Color applies to all four wheels
- Distinct from body color (user can set independently)

---

### R8: Conversational Design Assistance

**The AI should offer design suggestions and explain its choices, not just execute commands.**

#### Why
Not everyone knows exactly what they want. Some users will say "make it look aggressive" or "I want something classy." The AI should be a design partner - suggesting combinations, explaining why certain colors work together, offering alternatives. This elevates the experience from a tool to a collaborator.

#### What this means
- AI can suggest colors/finishes unprompted when appropriate
- AI explains reasoning ("Matte finishes hide imperfections and give a stealthy look")
- AI can reference real Porsche colors and their history
- AI has personality - enthusiastic about cars, not robotic

---

### R9: Real-Time Feedback

**All modifications must apply instantly with no perceptible delay.**

#### Why
The magic is in the immediacy. If you say "make it red" and wait 3 seconds, the spell is broken. Real-time feedback makes the experience feel responsive and modern. It also enables rapid iteration - users can try ten colors in thirty seconds.

#### What this means
- Color/finish changes render in under 100ms
- No loading spinners during customization
- AI response time should be fast (streaming if needed)
- Smooth transitions between states (optional but nice)

---

## MVP Boundary

For our first release, we're focused on the core loop: **see car → chat with AI → car changes → repeat**.

**In scope:**
- R1-R9 as described above
- Single car model (Porsche 911 Turbo)
- Desktop browsers only

**Explicitly out of scope (for now):**
- Multiple car models
- Wheel design/style changes (just color)
- Interior customization
- Decals, wraps, liveries
- Body kits, spoilers, accessories
- Saving or sharing configurations
- User accounts
- Mobile support

We'll add these later. First, we nail the core experience with one car.

---

## Success Criteria

How do we know if we've built something good?

1. **First reaction**: When someone first uses it, do they smile or say "whoa"?
2. **Speed**: Can a user go from "plain white car" to "their dream spec" in under 2 minutes?
3. **AI understanding**: Does the AI correctly interpret requests 90%+ of the time?
4. **Visual quality**: Does the car look good enough that users would screenshot and share it?

---

## Glossary

| Term | Definition |
|------|------------|
| Body color | The paint color of the car's exterior panels |
| Finish | The surface quality of the paint (gloss, matte, metallic) |
| Orbit controls | The ability to rotate the camera around a fixed point (the car) |
| HDRI | High Dynamic Range Image - used for realistic environment reflections |
| Hex color | A color represented as #RRGGBB (e.g., #FF0000 is red) |
