# Command Center

Open the search button in the portfolio navigation, or use Ctrl+K on Windows/Linux and Cmd+K on macOS. The shortcut leaves editable controls and already-open modal dialogs alone. The existing legacy home trigger uses the same component. Enter runs the selected command, arrows move the selection, and Escape closes the native dialog. The dialog traps focus, locks background scroll, and restores focus to the opener on close. Anchor commands move focus to the relevant content and retain fragment history.

Search matches localized labels, action aliases, project names, and technology keywords. The normal home lists visible sections, Support, public profiles, the existing CV file, email, language switch, project case studies, verified repository and live URLs, and stable technology anchors. Project demos marked coming soon are absent. The CV action downloads the existing HTML CV while the navbar keeps its existing view action.

Sharing uses the canonical production locale URL. A browser share dialog is used when supported. Clipboard copying is the fallback, and a selectable URL is available if copying fails. The QR dialog reuses the same share action and adds a verified professional identity, GitHub, LinkedIn, and CV alongside the existing QR. The portfolio does not request clipboard permissions itself.

Main files are `CommandPalette.tsx`, `PortfolioShare.tsx`, `command-center.css`, and the existing cinematic and legacy navbars. Search and navigation run locally. The palette uses the existing native-dialog scroll lock and no command library.
