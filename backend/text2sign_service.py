"""
Text -> sign lookup.

Indexes the sign media that already ships with the project, so no filenames are hard-coded:
  static/ISL_Gifs/*   word and phrase signs   (e.g. "thank you.gif", "hello.gif")
  static/letters/*    letter and digit signs  (e.g. "a.jpg", "1.png")
File names are matched case-insensitively; "_" and "-" count as spaces.
Longest phrase wins ("thank you" beats "thank" + "you"); unknown words are spelled out.
"""
import os
import re
from urllib.parse import quote

MEDIA_EXT = {".gif", ".png", ".jpg", ".jpeg", ".webp", ".mp4", ".webm"}


def _norm(filename):
    stem = os.path.splitext(filename)[0].lower()
    stem = re.sub(r"[_\-]+", " ", stem)
    return re.sub(r"\s+", " ", stem).strip()


class TextToSign:
    def __init__(self, static_dir, word_dirs=("ISL_Gifs",), letter_dirs=("letters",)):
        self.static_dir = static_dir
        self.words = self._index(word_dirs)
        self.letters = self._index(letter_dirs)
        self.max_phrase = max([len(k.split()) for k in self.words] or [1])

    def _index(self, dirs):
        index = {}
        for d in dirs:
            root = os.path.join(self.static_dir, d)
            for folder, _, files in os.walk(root):
                for name in sorted(files):
                    if os.path.splitext(name)[1].lower() not in MEDIA_EXT:
                        continue
                    rel = os.path.relpath(os.path.join(folder, name), self.static_dir).replace(os.sep, "/")
                    index.setdefault(_norm(name), "/static/" + quote(rel))
        return index

    def vocabulary(self):
        return sorted(self.words)

    def convert(self, text):
        cleaned = text.lower().replace("'", "").replace("’", "")
        words = re.findall(r"[a-z0-9]+", cleaned)
        tokens, i = [], 0
        while i < len(words):
            for n in range(min(self.max_phrase, len(words) - i), 0, -1):
                phrase = " ".join(words[i:i + n])
                if phrase in self.words:
                    tokens.append({"type": "word", "text": phrase, "url": self.words[phrase]})
                    i += n
                    break
            else:
                word = words[i]
                letters = [{"char": c, "url": self.letters.get(c) or self.words.get(c)} for c in word]
                tokens.append({"type": "spell", "text": word, "letters": letters})
                i += 1
        return {"text": text, "tokens": tokens}
