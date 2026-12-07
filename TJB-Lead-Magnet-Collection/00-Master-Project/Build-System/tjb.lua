-- Pandoc Lua filter: TJB component blocks.
--   ::: {.write lines=4 label="..."}   → ruled writing space
--   ::: rate                            → Likert rows (bullet list → numbered rows with 1–5 dots)
--     attributes: low="Rarely" high="Always"
--   ::: {.callout|.reflect|.try|.note|.warn} with optional title="..." → adds a small title line
--   h1 {kicker="Part 1"} → kicker span above the heading; data-run for the running footer.

local function raw(s) return pandoc.RawBlock('html', s) end

local function esc(s)
  return (s:gsub('&', '&amp;'):gsub('<', '&lt;'):gsub('>', '&gt;'))
end

function Div(el)
  if el.classes:includes('write') then
    local n = tonumber(el.attributes['lines'] or '3')
    local label = el.attributes['label']
    local out = { '<div class="write">' }
    if label then table.insert(out, '<div class="lab">' .. esc(label) .. '</div>') end
    for _ = 1, n do table.insert(out, '<div class="ln"></div>') end
    table.insert(out, '</div>')
    return raw(table.concat(out))
  end

  if el.classes:includes('rate') then
    local low = el.attributes['low'] or 'Not at all true'
    local high = el.attributes['high'] or 'Completely true'
    local start = tonumber(el.attributes['start'] or '1')
    local blocks = {}
    table.insert(blocks, raw('<div class="rate"><div class="head"><span>1 = ' .. esc(low) ..
      '</span><span>5 = ' .. esc(high) .. '</span></div>'))
    local n = start
    for _, b in ipairs(el.content) do
      if b.t == 'BulletList' or b.t == 'OrderedList' then
        for _, item in ipairs(b.content) do
          local txt = pandoc.write(pandoc.Pandoc(item), 'html')
          txt = txt:gsub('^<p>', ''):gsub('</p>%s*$', '')
          table.insert(blocks, raw('<div class="row"><span class="n">' .. n .. '</span><span class="tx">' ..
            txt .. '</span><span class="dots"><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i></span></div>'))
          n = n + 1
        end
      else
        table.insert(blocks, b)
      end
    end
    table.insert(blocks, raw('</div>'))
    return blocks
  end

  for _, c in ipairs({ 'callout', 'reflect', 'try', 'note', 'warn', 'cta' }) do
    if el.classes:includes(c) and el.attributes['title'] then
      local t = el.attributes['title']
      el.attributes['title'] = nil
      table.insert(el.content, 1, raw('<div class="t">' .. esc(t) .. '</div>'))
      return el
    end
  end

  if el.classes:includes('pagebreak') then
    return raw('<div class="pagebreak"></div>')
  end
end

function Header(el)
  if el.level == 1 then
    local plain = pandoc.utils.stringify(el.content)
    el.attributes['data-run'] = plain
    local k = el.attributes['kicker']
    if k then
      el.attributes['kicker'] = nil
      table.insert(el.content, 1, pandoc.RawInline('html', '<span class="kick">' .. esc(k) .. '</span>'))
    end
    return el
  end
end
