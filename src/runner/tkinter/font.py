"""Fonts don't change anything in the browser tkinter; this lets programs that set them still run."""

NORMAL = "normal"
BOLD = "bold"
ITALIC = "italic"
ROMAN = "roman"


class Font:
    def __init__(self, root=None, font=None, name=None, exists=False, **options):
        self._options = options

    def configure(self, **options):
        self._options.update(options)

    config = configure

    def cget(self, option):
        return self._options.get(option, "")

    def actual(self, option=None, displayof=None):
        return self._options.get(option, "") if option else dict(self._options)

    def measure(self, text, displayof=None):
        return 7 * len(text)

    def metrics(self, *options, **kw):
        return 15


def families(root=None, displayof=None):
    return ("Arial", "Courier New", "Times New Roman")


def nametofont(name, root=None):
    return Font(name=name)
