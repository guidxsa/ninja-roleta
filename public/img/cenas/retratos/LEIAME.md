# Retratos em destaque na História

O quadro da cena usa o mesmo caminho relativo do retrato base, seguido de `-512.webp` ou `-1024.webp`. Por exemplo, `ninja/kakashi.webp` usa `ninja/kakashi-512.webp` e `ninja/kakashi-1024.webp` nesta pasta.

Os arquivos de Naruto e Hiruzen foram exportados diretamente de `prototype/lab/refs/naruto.png` e `prototype/lab/refs/hiruzen.png`. Os do piloto foram reaproveitados da despedida de Zabuza e do encontro com Haku na floresta.

Para os outros personagens, o OpenAI ImageGen redesenhou o retrato de 256 px já usado no jogo. Cada referência principal corresponde à mesma chave em `public/img/`. Os retratos `viloes/hakuCivil.webp` e `viloes/zabuza.webp` orientaram apenas o traço.

## Direção da remasterização

A instrução pede retrato quadrado com pelo menos 1024 px, mantendo enquadramento, pose, expressão, proporções, cores, roupa e fundo da primeira referência. O objetivo é restituir o detalhe dos contornos sem introduzir elementos novos. O WebP é exportado em 512 px e 1024 px depois da conferência.

| Referência principal | Detalhes da instrução individual |
|---|---|
| `jornada/hinata` | dark indigo short bob and straight fringe with periwinkle highlights, pearly lavender eyes without pupils, pale blush and small smile, beige hooded jacket, navy Leaf forehead protector around her neck, muted mauve backdrop |
| `ninja/choji` | two sweeping copper side tufts, dark navy headwrap and Cloud-free Hidden Leaf protector at original angle, red cheek spirals, original neutral friendly face, cream scarf pleats, olive jacket, rust-orange backdrop |
| `ninja/iruka` | dark brown high ponytail, original Leaf forehead protector, discreet diagonal nose scar, warm brown eyes and a small smile, navy collar and olive flak jacket, gold-ochre backdrop |
| `ninja/jiraiya` | long spiky white hair framing the head, silver forehead protector bearing 油 in black as in the reference, two dark red marks from eyes to cheeks, narrow eyes, red and muted green clothing, reddish brown background |
| `ninja/kakashi` | the original swept silver spikes, diagonal Hidden Leaf forehead protector obscuring one eye, visible half-lidded gray eye, navy cloth mask covering nose and mouth, olive flak jacket and muted teal-gray background |
| `ninja/kiba` | sharp hood of black fur, navy Leaf forehead protector, original pointed canines in confident grin, narrow pale eyes and two long red fang-shaped cheek markings, gray jacket, deep red background |
| `ninja/lee` | round face and wide black pupils, pronounced dark eyebrows, neat round black bowl cut, confident gentle closed smile, forest-green high-neck shirt, pale desaturated green background |
| `ninja/neji` | long smooth dark brown hair with two prominent front locks, navy-gray Leaf forehead protector, pale lavender eyes without dark pupils, original serious closed lips, light beige high-collar fitted jacket, muted periwinkle background |
| `ninja/sakura` | long dusty pink hair, green eyes, the narrow teal head ribbon with the small silver Leaf plaque at the crown, original open-mouth smile and dark red zipped outfit, dusty plum backdrop |
| `ninja/sasuke` | spiky blue-black ducktail and long front bangs, blue Leaf forehead protector, original stern dark eyes, high navy collar, desaturated powder-blue backdrop |
| `ninja/shikamaru` | pineapple tuft of black hair at the top, original small earrings, tired sharp eyes looking forward, olive shinobi flak vest and gray undershirt, muted sage-brown background |
| `ninja/tsunade` | blonde center-parted hair with two low ties, purple diamond at center of forehead, warm narrowed brown eyes and confident mature expression, dull green coat and gray-beige crossover collar, tiny pale turquoise pendant, dark sage background |
| `viloes/gaara` | spiky saturated auburn hair, narrow pale teal eyes with their original black sockets, the red 愛 mark on the viewer's right, off-white cloth and leather gourd strap with the gourd over the right shoulder, light burnt ochre background |
| `viloes/jirobo` | broad face and shoulders, narrow stern eyes, short angular red mohawk, pale sleeveless tunic with original neck stitches, large subdued purple rope at both shoulders and plain earthy orange background |
| `viloes/kidomaru` | deep tan skin with strong jaw and small confident smile, high spiky black puff, the silver Sound forehead protector with one musical note, original narrow eyes, crossed ivory vest, extra arms visible only as they appear at crop edges, purple shoulder rope and muted brown-green background |

## Prompts do piloto

### Zabuza

Referência principal `viloes/zabuza.webp`. Referências de estilo `viloes/hakuCivil.webp` e `viloes/haku.webp`.

> Edit ONLY the first reference, an existing small portrait texture of masked Zabuza, into a faithful native high-resolution remaster for the same game. First reference is the sole subject and exact composition to preserve. The second and third are reference-only examples of the same project's painted ink style, do not depict or borrow their characters, wardrobe or props. Render a single square 1024x1024 portrait, pixels with clean detail, same exact top-cropped spiky black hair silhouette, same proportions and angle, original oblique navy forehead protector with Mist symbol, narrow stern eyes, cream cloth strips covering nose and mouth with exactly the same visual construction, bare shoulders and diagonal navy sword strap, square gray cleaver seen behind the right shoulder, subdued mottled slate-blue flat background. Keep rough muted color fills + hand-inked linework existing style and preserve the precise relative landmarks and negative space for the original game crop. Redraw from the underlying visual rather than bilinear upscaling or oversharpening. Small refined ink lines, soft flat cel shadows, no pores, no pseudo-realism, no haloes, same expression and cropped shoulder edges. No typography, borders, signatures, extra equipment, light effects, other figures or redesigned outfit. Opaque image, output the artwork only.

### Haku

Referência principal `viloes/hakuCivil.webp`. Referências de estilo `viloes/zabuza.webp` e `viloes/hakuUnmasked.webp`.

> Edit ONLY the first reference, the game portrait of Haku in civilian clothes in the forest, into a high-resolution hand-inked remaster of the same picture. Second and third references are style controls only. Render a single square 1024x1024. Preserve the exact head height and front-facing position, slight calm expression, softly shaped narrow ash-brown eyes, long straight black hair down over two shoulders with center part, olive matte background, dark choker, subdued pink kimono, red-brown crossed collar, red spiral marks on each upper sleeve. Maintain the same facial proportions, crop, color palette, painted paper microtexture and design from the first picture. Haku has no headband, weapon, mask or hair ornaments in this portrait. Crisp rebuilt fine outlines around the eyes and collar with natural thin ink strokes, readable hair shapes with minimal muted highlights; no beauty retouch, new clothing, jewelry, background scene, other figures, UI, new text, signatures, hard glow or photorealism. Match the warm faded 2D cel-like treatment exactly, no generic glossy anime. Opaque, output the artwork only.
