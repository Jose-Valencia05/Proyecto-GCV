import assert from "node:assert/strict";
import test from "node:test";
import { sanitizeCvRichText } from "../lib/cv-rich-text.ts";

test("keeps CV formatting, list numbering and safe links", () => {
    const html = '<h5>Perfil</h5><p><strong>Java</strong> <em>web</em><br /><u>SQL</u> <s>legado</s></p>'
        + '<ol start="3"><li><p><a href="https://example.test/">Proyecto</a></p></li></ol>';
    assert.equal(sanitizeCvRichText(html), html);
    assert.equal(sanitizeCvRichText(sanitizeCvRichText(html)), html);
});

test("removes interactive markup, unapproved attributes and link protocols", () => {
    const html = '<p style="color: red" onclick="ignored">Texto</p>'
        + '<button>Botón</button><a href="unknown:ignored" target="_blank">Enlace</a>'
        + '<svg><title>Icono</title></svg>';
    assert.equal(sanitizeCvRichText(html), "<p>Texto</p>Botón<a>Enlace</a>Icono");
});
