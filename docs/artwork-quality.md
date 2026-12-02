# Artwork quality pass

Based on master 63b70162b81642fc7241b12ccb2e5d7d84986f85. This branch modifies artwork and presentation, not Firebase, user profiles, or guided/open stage logic.

| Original asset | Old pixels | Replacement |
|---|---:|---|
| pr-hero.webp | 309 × 310 | 1672 × 941 independent Puerto Rico-inspired painting |
| mx-hero.webp | 382 × 110 | 623 × 623 Mexican jacaranda park painting; verified Guanajuato photograph (3837 × 1859) for large views when online |
| es-hero.webp | 387 × 110 | 625 × 625 Córdoba-inspired courtyard painting; verified Córdoba photograph (3456 × 2304) for large views when online |
| pr-sidebar.webp | 199 × 225 | 1254 × 1254 standalone café painting |
| pr-postcard.webp | 196 × 144 | 508 × 508 Puerto Rico-inspired harbor painting |
| tile-chat.webp | 54 × 106 | 506 × 506 family painting, Puerto Rico only |
| tile-flashcards.webp | 47 × 93 | 506 × 506 wooden cabinet painting |
| tile-culture.webp | 51 × 90 | retired; selected region's own art or no image |
| tile-shadowing.webp | 45 × 65 | retired; existing scalable icon |
| paper-texture.webp | 384 × 384 | unchanged; tiled, not stretched |

Photographs: [Guanajuato, Juan Carlos Fonseca Mata, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Guanajuato_vista_panor%C3%A1mica_-_C%C3%BApulas,_torres_y_casas.jpg) and [Córdoba, Adam Jones, CC BY-SA 2.0](https://commons.wikimedia.org/wiki/File:Flower-Laden_Patio_-_Cordoba,_Spain.jpg). Photographs have visible source and license links, and the browser uses the local painting if a remote source fails. No derivative photograph is distributed. Local paintings are AI-generated illustrations, not documentary photos. Remaining 18 dialects keep their existing color treatment, without falsely assigning Puerto Rican imagery to them.

Native-resolution paintings are still needed for large Mexico/Spain surfaces when offline and for the other dialects. No arbitrary raster upscaling is used. Test browser rendering at 390, 768, 1440 and 1920 CSS pixels, DPR 1, 2, 3, and offline fallback. Raster images have finite resolution; no promise of unlimited zoom without detail loss.
