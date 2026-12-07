-- DOCX variant of the TJB filter: same fenced-div vocabulary, rendered with Word-native constructs.
local function esc(s) return s end

function Div(el)
  if el.classes:includes('write') then
    local n = tonumber(el.attributes['lines'] or '3')
    local out = {}
    if el.attributes['label'] then
      table.insert(out, pandoc.Para({ pandoc.Strong({ pandoc.Str(el.attributes['label']) }) }))
    end
    for _ = 1, n do
      table.insert(out, pandoc.Div({ pandoc.Para({ pandoc.Str(string.rep('_', 78)) }) }, pandoc.Attr('', {}, { { 'custom-style', 'Write Line' } })))
    end
    return out
  end
  if el.classes:includes('rate') then
    local low = el.attributes['low'] or 'Not at all true'
    local high = el.attributes['high'] or 'Completely true'
    local out = { pandoc.Para({ pandoc.Emph({ pandoc.Str('Rate each statement: 1 = ' .. low .. ' … 5 = ' .. high) }) }) }
    local n = tonumber(el.attributes['start'] or '1')
    for _, b in ipairs(el.content) do
      if b.t == 'BulletList' or b.t == 'OrderedList' then
        for _, item in ipairs(b.content) do
          local inl = {}
          for _, blk in ipairs(item) do
            if blk.t == 'Para' or blk.t == 'Plain' then
              for _, i in ipairs(blk.content) do table.insert(inl, i) end
            end
          end
          table.insert(inl, 1, pandoc.Str(n .. '.  '))
          table.insert(inl, pandoc.Str('      ①  ②  ③  ④  ⑤'))
          table.insert(out, pandoc.Para(inl))
          n = n + 1
        end
      end
    end
    return out
  end
  for _, c in ipairs({ 'callout', 'reflect', 'try', 'note', 'warn', 'cta', 'scripture', 'card' }) do
    if el.classes:includes(c) then
      local t = el.attributes['title']
      if t then table.insert(el.content, 1, pandoc.Para({ pandoc.Strong({ pandoc.Str(t) }) })) end
      el.attributes['title'] = nil
      el.attributes['custom-style'] = 'Box ' .. c
      return el
    end
  end
  if el.classes:includes('ref') then
    el.attributes['custom-style'] = 'Scripture Ref'
    return el
  end
  if el.classes:includes('pagebreak') then
    return pandoc.RawBlock('openxml', '<w:p><w:r><w:br w:type="page"/></w:r></w:p>')
  end
end

function Header(el)
  el.attributes['kicker'] = nil
  return el
end
