# Present Bounce

The Present Bounce station in the 3D Snow Village now opens Google's original Present Bounce experience at:

https://santatracker.google.com/presentbounce.html

This uses Google's actual game scene rather than a recreated physics demo. The original game supplies its own background, spring and conveyor artwork, level layouts, physics, sound effects and soundtrack.

The local index.html is a full-screen wrapper with a return-to-village control. The React station wrapper pauses the village soundtrack while the Google game is open; the village soundtrack resumes on return only if it was playing before the game opened.

## Original source and attribution

- Google Santa Tracker source: https://github.com/google/santa-tracker-web
- Present Bounce scene source: https://github.com/google/santa-tracker-web/tree/main/static/scenes/presentbounce
- Google's repository states that image and audio assets are licensed CC-BY; other code is Apache 2.0. See the upstream repository's LICENSE and asset notices.

This is an independently maintained Rohans Web village integration, not an official Google product.
