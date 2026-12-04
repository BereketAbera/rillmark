"""Original Rillmark illustration geometry. No fonts, stock artwork or raster inputs."""

from html import escape
import re


def build_illustrations(svg, layer, rect, path, mark):
    palettes = {
        'light': dict(bg='#f3f1e7', ink='#245f55', paper='#fffdf7', soft='#dce5d4',
                      middle='#95af94', line='#becdb5', gold='#d5a34d', shadow='#cbd8c2'),
        'dark': dict(bg='#1c302e', ink='#b8d7bc', paper='#2c4640', soft='#36534a',
                     middle='#6f9581', line='#46685a', gold='#e0b76b', shadow='#152623'),
    }
    titles = {
        'river-studio': ('A studio in flow', 'A river ribbon connects a small working canvas, a sun and a family of considered interface blocks.'),
        'open-collection': ('Room for discoveries', 'An open paper folio holds a botanical study and a winding route, with room for another discovery.'),
        'find-thread': ('Follow the thread', 'A magnifying lens reveals the connection between scattered reference cards and a single flowing thread.'),
        'quiet-inbox': ('A little breathing room', 'A completed note rests in a folded inbox beneath a rising sun and quiet river contours.'),
    }

    def circle(x, y, radius, fill, stroke=None, width=2):
        return f'<circle cx="{x}" cy="{y}" r="{radius}" fill="{fill}"' + (f' stroke="{stroke}" stroke-width="{width}"' if stroke else '') + '/>'

    def group(body, transform):
        return f'<g transform="{transform}">{body}</g>'

    def stem(p, x, y, scale=1):
        drawing = path('M0 72C8 50 1 25 20 0', stroke=p['ink'], sw=2)
        drawing += path('M7 43C-15 42-21 23-17 15C1 17 11 27 7 43Z', p['middle'])
        drawing += path('M10 29C12 9 30 7 38 10C35 26 25 35 10 29Z', p['ink'])
        return group(drawing, f'translate({x} {y}) scale({scale})')

    def ticks(p, x, y):
        return path(f'M{x-9} {y}h18 M{x} {y-9}v18', stroke=p['ink'], sw=1.5)

    def backdrop(p):
        # Broad shapes establish the composition; sparse survey marks reward a closer look.
        body = rect(0, 0, 640, 480, p['bg'], 28)
        body += path('M40 365C138 276 172 405 287 358S475 264 600 336V440H40Z', p['soft'])
        body += ''.join(circle(x, y, 1.25, p['line']) for x in range(48, 610, 32) for y in [48, 80, 400, 432])
        body += ticks(p, 56, 132) + ticks(p, 584, 370)
        return layer('01 · Paper and survey marks', body)

    def studio(p):
        body = backdrop(p)
        body += layer('02 · Sun and river', circle(459, 135, 78, p['gold'])
            + path('M28 282C105 178 194 208 239 286C288 371 358 369 392 315C426 261 468 237 612 275', stroke=p['middle'], sw=38)
            + path('M28 282C105 178 194 208 239 286C288 371 358 369 392 315C426 261 468 237 612 275', stroke=p['bg'], sw=2)
            + path('M36 318C113 214 176 246 216 310C265 395 363 407 415 338C459 280 492 278 600 310', stroke=p['line'], sw=1.5))
        window = rect(173, 111, 299, 240, p['shadow'], 14)
        window += path('M174 98H451V314Q451 332 433 332H174Q156 332 156 314V116Q156 98 174 98Z', p['paper'], p['ink'], 2)
        window += path('M156 136H451 M224 136V332', stroke=p['line'], sw=1.5)
        window += circle(175, 117, 3, p['gold']) + circle(188, 117, 3, p['middle']) + circle(201, 117, 3, p['line'])
        window += mark(p['ink'], 169, 156, .36)
        window += rect(170, 211, 38, 5, p['line'], 2) + rect(170, 226, 29, 5, p['line'], 2)
        window += rect(242, 157, 108, 7, p['ink'], 3) + rect(242, 176, 151, 4, p['line'], 2)
        window += rect(242, 199, 85, 68, p['soft'], 8) + rect(339, 199, 93, 68, p['soft'], 8)
        window += path('M256 245L273 228L288 236L311 215 M351 250V238 M366 250V228 M381 250V235 M396 250V214 M411 250V222', stroke=p['ink'], sw=3)
        window += rect(242, 288, 126, 5, p['line'], 2) + rect(242, 304, 84, 5, p['line'], 2)
        body += layer('03 · Working canvas', group(window, 'rotate(-5 310 220)'))
        note = rect(423, 277, 104, 91, p['ink'], 12) + path('M445 307H501 M445 322H484', stroke=p['paper'], sw=3)
        note += circle(502, 348, 8, p['gold'])
        body += layer('04 · Collected details', group(note, 'rotate(9 475 322)') + stem(p, 111, 314, .85)
            + circle(119, 127, 18, p['paper'], p['ink']) + path('M111 127h16 M119 119v16', stroke=p['ink'], sw=2))
        return body

    def collection(p):
        body = backdrop(p)
        body += layer('02 · Orbit and field', circle(321, 226, 155, 'none', p['line'], 1.5)
            + circle(321, 226, 130, 'none', p['line'], 1.5) + circle(445, 120, 31, p['gold']))
        back = path('M135 179Q135 164 150 164H246L267 187H491V357Q491 376 472 376H153Q135 376 135 357Z', p['middle'], p['ink'], 2)
        body += layer('03 · Open folio', back)
        paper = rect(180, 103, 168, 230, p['shadow'], 10) + rect(169, 92, 168, 230, p['paper'], 10, p['ink'], 2)
        paper += rect(191, 115, 79, 5, p['ink'], 2) + rect(191, 130, 112, 4, p['line'], 2)
        paper += group(stem(p, 0, 0, 1.5), 'translate(243 166)')
        paper += path('M192 290H311', stroke=p['line'], sw=2)
        second = rect(322, 132, 130, 183, p['soft'], 9, p['ink'], 2)
        second += path('M345 160C422 140 346 247 419 256', stroke=p['ink'], sw=3)
        second += circle(345, 160, 6, p['gold']) + circle(419, 256, 6, p['paper'], p['ink'])
        body += layer('04 · Field notes', group(second, 'rotate(8 387 223)') + group(paper, 'rotate(-8 253 206)'))
        front = path('M116 264H264L286 245H510L484 366Q482 380 467 380H154Q139 380 136 366Z', p['paper'], p['ink'], 2)
        front += path('M137 280H261L282 261H488', stroke=p['line'], sw=1.5)
        front += rect(262, 311, 99, 29, p['soft'], 5) + path('M282 326H341', stroke=p['ink'], sw=2)
        body += layer('05 · Folded cover', front + stem(p, 547, 256, .8) + ticks(p, 98, 204))
        return body

    def thread(p):
        body = backdrop(p)
        body += layer('02 · The connecting thread', path('M37 304C94 367 167 333 170 266C174 183 242 152 313 206S418 314 475 223S574 151 601 191', stroke=p['middle'], sw=3)
            + path('M40 319C106 382 183 342 185 269C189 195 242 170 306 221S426 336 489 237S574 167 597 207', stroke=p['line'], sw=1.5))
        card = rect(91, 140, 126, 160, p['paper'], 10, p['ink'], 2)
        card += rect(109, 159, 58, 5, p['ink'], 2) + rect(109, 177, 85, 4, p['line'], 2)
        card += path('M109 249L132 212L153 233L175 203L197 249Z', p['soft']) + circle(183, 207, 12, p['gold'])
        small = rect(417, 117, 121, 95, p['paper'], 9, p['ink'], 2) + rect(435, 137, 71, 5, p['ink'], 2)
        small += rect(435, 155, 84, 4, p['line'], 2) + rect(435, 170, 54, 4, p['line'], 2)
        body += layer('03 · Reference cards', group(card, 'rotate(-12 154 220)') + group(small, 'rotate(10 478 165)'))
        lens = circle(322, 242, 97, p['shadow']) + circle(312, 231, 97, p['paper'], p['ink'], 4)
        lens += circle(312, 231, 81, p['soft'], p['line'], 1.5)
        lens += path('M239 260C269 251 260 196 296 202S329 264 384 227', stroke=p['ink'], sw=5)
        lens += circle(295, 202, 10, p['gold'], p['paper'], 3) + circle(345, 247, 7, p['paper'], p['ink'], 2)
        lens += path('M378 304L448 374', stroke=p['ink'], sw=20) + path('M392 313L451 372', stroke=p['middle'], sw=4)
        lens += path('M260 188C271 172 286 164 301 162', stroke=p['paper'], sw=5)
        body += layer('04 · A closer look', lens + ticks(p, 532, 301) + circle(80, 100, 8, p['gold']))
        return body

    def inbox(p):
        body = backdrop(p)
        body += layer('02 · Quiet horizon', circle(324, 160, 91, p['gold'])
            + path('M91 197H210 M438 197H558 M126 214H191 M464 214H532', stroke=p['line'], sw=2)
            + path('M292 56V44 M392 73L400 63 M424 118L439 113 M244 73L236 63', stroke=p['gold'], sw=2))
        body += layer('03 · Completed note', group(rect(235, 136, 182, 194, p['shadow'], 10)
            + rect(223, 125, 182, 194, p['paper'], 10, p['ink'], 2)
            + circle(314, 183, 25, p['soft']) + path('M301 183L310 192L327 172', stroke=p['ink'], sw=3)
            + rect(255, 230, 118, 5, p['line'], 2) + rect(270, 246, 88, 5, p['line'], 2)
            + rect(284, 281, 60, 5, p['ink'], 2), 'rotate(6 314 220)'))
        tray = path('M166 245H232L251 284H385L404 245H474L503 350H137Z', p['middle'], p['ink'], 2)
        tray += path('M137 350H269Q280 350 284 363H357Q361 350 372 350H503V382Q503 396 489 396H151Q137 396 137 382Z', p['paper'], p['ink'], 2)
        tray += path('M153 370H250 M390 370H487', stroke=p['line'], sw=2)
        body += layer('04 · Folded inbox', tray + stem(p, 98, 285, .9))
        body += layer('05 · Settled ripples', path('M260 425C286 418 354 418 380 425 M281 435C300 430 342 430 360 435', stroke=p['ink'], sw=1.5))
        return body

    scenes = {'river-studio': studio, 'open-collection': collection, 'find-thread': thread, 'quiet-inbox': inbox}
    artworks = []
    for name, draw in scenes.items():
        title, description = titles[name]
        for mode, palette in palettes.items():
            suffix = '' if mode == 'light' else '-dark'
            svg(f'illustration-{name}{suffix}', 640, 480, draw(palette), title, description)
        artworks.append(dict(name=name, title=title, description=description, width=640, height=480))

    # A separate review board keeps the new family and its night palette together.
    board = rect(0, 0, 1360, 1200, '#fffdf7')
    for index, (name, draw) in enumerate(scenes.items()):
        x, y = 40 + (index % 2) * 660, 30 + (index // 2) * 590
        light = re.sub(r'id="([^"]+)"', rf'id="{name}-light-\1"', draw(palettes['light']))
        dark = re.sub(r'id="([^"]+)"', rf'id="{name}-dark-\1"', draw(palettes['dark']))
        board += group(light, f'translate({x} {y}) scale(.64)')
        board += group(dark, f'translate({x+247} {y+235}) scale(.58)')
        board += f'<text x="{x}" y="{y+548}" font-family="sans-serif" font-size="23" fill="#245f55">0{index+1} / {escape(titles[name][0])}</text>'
    svg('illustration-board', 1360, 1200, layer('Illustration family', board), 'Rillmark / Collected currents', 'Four original illustrations, each with a light and a dark palette.')
    return artworks
