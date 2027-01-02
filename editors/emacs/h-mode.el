;;; h-mode.el --- Major mode for the H programming language (.hln) -*- lexical-binding: t; -*-

;; Copyright (c) 2026 The H Project Contributors
;; License: Apache-2.0
;; Version: 0.1.0
;; Package-Requires: ((emacs "27.1"))
;; Keywords: languages

;;; Commentary:
;; Major mode for H (.hln) providing syntax highlighting, block indentation,
;; Imenu navigation, hlc compilation error matching, hlfmt formatting, and
;; automatic Eglot registration for hl-lsp.

;;; Code:

(require 'prog-mode)
(require 'json)
(require 'subr-x)

(defgroup h nil
  "Support for the H programming language."
  :group 'languages
  :prefix "h-")

(defcustom h-indent-offset 2
  "Number of spaces per indentation level in `h-mode'."
  :type 'integer
  :safe #'integerp
  :group 'h)

(defcustom h-hlfmt-command "hlfmt"
  "Path to the `hlfmt' formatter executable."
  :type 'string
  :group 'h)

(defcustom h-hlproj-command "hlproj"
  "Path to the `hlproj' projectional editor executable."
  :type 'string
  :group 'h)

(defcustom h-lsp-command '("hl-lsp")
  "Command list used by Eglot to start the H language server."
  :type '(repeat string)
  :group 'h)

(defconst h-proj-view-modes
  '("outline" "tree" "table" "source" "json")
  "Supported projection view modes for `hlproj'.")

(defconst h-keywords
  '("def" "mut" "end" "struct" "union" "class" "enum" "interface"
    "const" "if" "elsif" "else" "unless" "while" "for" "in" "match" "when"
    "break" "next" "return" "extern" "import" "and" "or" "not"
    "do" "with_arena" "defer" "fn" "yield" "priv" "type" "as")
  "Keywords highlighted in `h-mode'.")

(defconst h-constants
  '("true" "false" "nil" "self")
  "Built-in constants in `h-mode'.")

(defconst h-builtins
  '("sizeof" "alignof" "offsetof" "static_assert" "bitcast"
    "field_parent_ptr" "utf16" "asm" "asm_intel" "asm_pure" "global_asm"
    "puts" "print")
  "Built-in intrinsics in `h-mode'.")

(defconst h-builtin-types
  '("I8" "I16" "I32" "I64" "Isize"
    "U8" "U16" "U32" "U64" "Usize"
    "F32" "F64" "Bool" "Void" "String"
    "Array" "StaticArray" "Simd" "Ptr" "Slice"
    "Arena" "Fn" "Target" "Result" "Map" "Heap")
  "Built-in and standard type names in `h-mode'.")

(defvar h-mode-syntax-table
  (let ((st (make-syntax-table)))
    (modify-syntax-entry ?# "<" st)
    (modify-syntax-entry ?\n ">" st)
    (modify-syntax-entry ?\" "\"" st)
    (modify-syntax-entry ?\' "\"" st)
    (modify-syntax-entry ?\\ "\\" st)
    (modify-syntax-entry ?_ "w" st)
    (modify-syntax-entry ?@ "'" st)
    st)
  "Syntax table for `h-mode'.")

(defvar h-font-lock-keywords
  (list
   ;; Attributes: @[nogc], @[repr(C)], etc.
   '("@\\[[^]\n]*\\]" . font-lock-preprocessor-face)
   ;; Function and method declarations
   '("\\<def\\>[ \t]+\\([a-z_][A-Za-z0-9_]*\\)" 1 font-lock-function-name-face)
   ;; Type declarations
   '("\\<\\(?:struct\\|union\\|class\\|enum\\|interface\\|type\\)\\>[ \t]+\\([A-Z][A-Za-z0-9_]*\\)"
     1 font-lock-type-face)
   ;; Keywords, constants, builtins, built-in types
   (cons (regexp-opt h-keywords 'symbols) 'font-lock-keyword-face)
   (cons (regexp-opt h-constants 'symbols) 'font-lock-constant-face)
   (cons (regexp-opt h-builtins 'symbols) 'font-lock-builtin-face)
   (cons (regexp-opt h-builtin-types 'symbols) 'font-lock-type-face)
   ;; User-defined types (PascalCase)
   '("\\<[A-Z][A-Za-z0-9_]*\\>" . font-lock-type-face)
   ;; Instance fields (@field)
   '("@[a-z_][A-Za-z0-9_]*" . font-lock-variable-name-face)
   ;; Numeric literals
   '("\\<0[xX][0-9a-fA-F_]+\\>" . font-lock-constant-face)
   '("\\<[0-9][0-9_]*\\(?:\\.[0-9_]+\\)?\\(?:[eE][+-]?[0-9_]+\\)?\\>" . font-lock-constant-face))
  "Font-lock rules for `h-mode'.")

(defvar h-imenu-generic-expression
  '(("Functions" "^[ \t]*\\(?:priv[ \t]+\\)?\\(?:mut[ \t]+\\)?def[ \t]+\\([a-z_][A-Za-z0-9_]*\\)" 1)
    ("Types" "^[ \t]*\\(?:priv[ \t]+\\)?\\(?:struct\\|union\\|class\\|enum\\|interface\\|type\\)[ \t]+\\([A-Z][A-Za-z0-9_]*\\)" 1))
  "Imenu patterns for `h-mode'.")

(defun h--strip-line (line)
  "Return LINE with strings masked and trailing `#` comment removed."
  (let ((len (length line))
        (i 0)
        (in-dq nil)
        (in-sq nil)
        (chars nil))
    (while (< i len)
      (let ((ch (aref line i)))
        (cond
         (in-dq
          (if (and (= ch ?\\) (< (1+ i) len))
              (setq i (+ i 2))
            (when (= ch ?\") (setq in-dq nil))
            (push ?\s chars)
            (setq i (1+ i))))
         (in-sq
          (if (and (= ch ?\\) (< (1+ i) len))
              (setq i (+ i 2))
            (when (= ch ?\') (setq in-sq nil))
            (push ?\s chars)
            (setq i (1+ i))))
         ((= ch ?#)
          (setq i len))
         ((= ch ?\")
          (setq in-dq t)
          (push ?\s chars)
          (setq i (1+ i)))
         ((= ch ?\')
          (setq in-sq t)
          (push ?\s chars)
          (setq i (1+ i)))
         (t
          (push ch chars)
          (setq i (1+ i))))))
    (apply #'string (nreverse chars))))

(defun h--line-opens-block-p (code)
  "Return non-nil if stripped CODE opens an H block without closing it."
  (and (not (string-match-p "\\<end\\>[ \t]*\\'" code))
       (not (string-match-p "\\`[ \t]*\\(?:priv[ \t]+\\)?extern\\>" code))
       (or (string-match-p
            "\\`[ \t]*\\(?:priv[ \t]+\\)?\\(?:mut[ \t]+\\)?\\(?:def\\|struct\\|union\\|class\\|enum\\|interface\\)\\>"
            code)
           (string-match-p
            "\\`[ \t]*\\(?:if\\|elsif\\|else\\|unless\\|while\\|for\\|when\\|with_arena\\)\\>"
            code)
           (string-match-p "\\<do\\>[ \t]*\\(?:|[^|]*|\\)?[ \t]*\\'" code))))

(defun h--bracket-delta (code)
  "Return net open minus close bracket count in CODE."
  (let ((delta 0))
    (dotimes (i (length code))
      (pcase (aref code i)
        ((or ?\( ?\[ ?\{) (setq delta (1+ delta)))
        ((or ?\) ?\] ?\}) (setq delta (1- delta)))))
    delta))

(defun h--calculate-indent ()
  "Compute target indentation column for current line in `h-mode'."
  (save-excursion
    (beginning-of-line)
    (if (bobp)
        0
      (let* ((cur (h--strip-line (buffer-substring-no-properties
                                  (line-beginning-position) (line-end-position))))
             (prev-indent 0)
             (prev-code "")
             (found nil))
        (while (and (not found) (zerop (forward-line -1)))
          (let ((raw (buffer-substring-no-properties
                      (line-beginning-position) (line-end-position))))
            (unless (string-match-p "\\`[ \t]*\\(?:#.*\\)?\\'" raw)
              (setq prev-indent (current-indentation)
                    prev-code (h--strip-line raw)
                    found t))))
        (if (not found)
            0
          (let ((indent prev-indent)
                (bdelta (h--bracket-delta prev-code)))
            (cond
             ((> bdelta 0) (setq indent (+ indent h-indent-offset)))
             ((h--line-opens-block-p prev-code)
              (setq indent (+ indent h-indent-offset))))
            (cond
             ((string-match-p "\\`[ \t]*\\(?:end\\|elsif\\|else\\)\\>" cur)
              (setq indent (- indent h-indent-offset)))
             ((string-match-p "\\`[ \t]*when\\>" cur)
              (unless (string-match-p "\\`[ \t]*\\(?:match\\|when\\)\\>" prev-code)
                (setq indent (- indent h-indent-offset))))
             ((string-match-p "\\`[ \t]*[])}]" cur)
              (setq indent (- indent h-indent-offset))))
            (max 0 indent)))))))

(defun h-indent-line ()
  "Indent current line according to H block structure."
  (interactive)
  (let ((target (h--calculate-indent))
        (offset (- (point) (save-excursion (back-to-indentation) (point)))))
    (indent-line-to target)
    (when (> offset 0)
      (forward-char offset))))

(defun h-format-buffer ()
  "Format the current H buffer in place using `hlfmt --write'."
  (interactive)
  (unless buffer-file-name
    (user-error "Save buffer to a file before formatting with hlfmt"))
  (unless (executable-find h-hlfmt-command)
    (user-error "Cannot find `%s' in exec-path" h-hlfmt-command))
  (save-buffer)
  (let ((status (call-process h-hlfmt-command nil nil nil "--write" buffer-file-name)))
    (if (zerop status)
        (revert-buffer t t t)
      (error "hlfmt exited with status %d" status))))

(defun h--parse-json-string (raw)
  "Parse JSON string RAW into alists and lists."
  (if (fboundp 'json-parse-string)
      (json-parse-string raw :object-type 'alist :array-type 'list :null-object nil :false-object nil)
    (let ((json-object-type 'alist)
          (json-array-type 'list)
          (json-false nil)
          (json-null nil))
      (json-read-from-string raw))))

(defun h-proj-view (mode)
  "Render the current H file in projection MODE inside `*H-Projection*'."
  (interactive
   (list (completing-read "Projection mode: " h-proj-view-modes nil t nil nil "outline")))
  (unless buffer-file-name
    (user-error "Save buffer to a file before running h-proj-view"))
  (unless (executable-find h-hlproj-command)
    (user-error "Cannot find `%s' in exec-path" h-hlproj-command))
  (when (buffer-modified-p)
    (save-buffer))
  (let* ((use-mode (if (string-empty-p mode) "outline" mode))
         (file buffer-file-name)
         (outbuf (get-buffer-create "*H-Projection*"))
         (status nil))
    (with-current-buffer outbuf
      (let ((inhibit-read-only t))
        (erase-buffer)
        (setq status (call-process h-hlproj-command nil t nil
                                   "view" "--mode" use-mode "--ids" file))
        (unless (zerop status)
          (error "hlproj view failed (%d): %s" status (string-trim (buffer-string))))
        (goto-char (point-min)))
      (special-mode))
    (pop-to-buffer outbuf)))

(defun h-proj-apply (op node-id &optional arg)
  "Apply projectional operation OP to NODE-ID (with optional ARG) via `hlproj'."
  (interactive
   (list (read-string "Projectional op: ")
         (read-string "Node ID (optional): ")
         (read-string "Argument (optional): ")))
  (unless buffer-file-name
    (user-error "Save buffer to a file before running h-proj-apply"))
  (unless (executable-find h-hlproj-command)
    (user-error "Cannot find `%s' in exec-path" h-hlproj-command))
  (when (string-empty-p (string-trim op))
    (user-error "Projectional op cannot be empty"))
  (save-buffer)
  (let ((args (list "apply" "--op" (string-trim op) "--in-place"))
        (file buffer-file-name)
        (saved-line (line-number-at-pos))
        (saved-col (current-column)))
    (unless (string-empty-p (string-trim (or node-id "")))
      (setq args (append args (list "--node" (string-trim node-id)))))
    (unless (string-empty-p (or arg ""))
      (setq args (append args (list "--arg" arg))))
    (setq args (append args (list file)))
    (with-temp-buffer
      (let ((status (apply #'call-process h-hlproj-command nil t nil args)))
        (unless (zerop status)
          (error "hlproj apply failed (%d): %s" status (string-trim (buffer-string))))))
    (revert-buffer t t t)
    (goto-char (point-min))
    (forward-line (max 0 (1- saved-line)))
    (move-to-column saved-col)
    (message "Applied projectional op: %s" op)))

(defun h-proj-next-hole ()
  "Jump point to the next projectional hole in the current H buffer."
  (interactive)
  (unless buffer-file-name
    (user-error "Save buffer to a file before running h-proj-next-hole"))
  (unless (executable-find h-hlproj-command)
    (user-error "Cannot find `%s' in exec-path" h-hlproj-command))
  (when (buffer-modified-p)
    (save-buffer))
  (let* ((file buffer-file-name)
         (raw (with-temp-buffer
                (let ((status (call-process h-hlproj-command nil t nil "view" "--mode" "json" "--holes" file)))
                  (unless (zerop status)
                    (error "hlproj view --holes failed (%d): %s" status (string-trim (buffer-string))))
                  (buffer-string))))
         (holes (h--parse-json-string raw)))
    (if (null holes)
        (message "No projectional holes in buffer")
      (let* ((sorted (sort (copy-sequence holes)
                           (lambda (a b)
                             (let ((la (or (alist-get 'line a) 1))
                                   (lb (or (alist-get 'line b) 1))
                                   (ca (or (alist-get 'col a) 1))
                                   (cb (or (alist-get 'col b) 1)))
                               (if (/= la lb) (< la lb) (< ca cb))))))
             (cur-line (line-number-at-pos))
             (cur-col (1+ (current-column)))
             (target (car sorted)))
        (catch 'found
          (dolist (h sorted)
            (let ((hl (or (alist-get 'line h) 1))
                  (hc (or (alist-get 'col h) 1)))
              (when (or (> hl cur-line)
                        (and (= hl cur-line) (> hc cur-col)))
                (setq target h)
                (throw 'found t)))))
        (let ((tline (or (alist-get 'line target) 1))
              (tcol (or (alist-get 'col target) 1))
              (tid (or (alist-get 'id target) 0))
              (tsort (or (alist-get 'hole_sort target)
                         (alist-get 'sort target)
                         "expr")))
          (goto-char (point-min))
          (forward-line (max 0 (1- tline)))
          (move-to-column (max 0 (1- tcol)))
          (message "Projectional hole #%s (%s)" tid tsort))))))

;;;###autoload
(define-derived-mode h-mode prog-mode "H"
  "Major mode for editing H (`.hln') source files."
  :syntax-table h-mode-syntax-table
  (setq-local comment-start "# ")
  (setq-local comment-end "")
  (setq-local comment-start-skip "#+[ \t]*")
  (setq-local indent-tabs-mode nil)
  (setq-local tab-width h-indent-offset)
  (setq-local indent-line-function #'h-indent-line)
  (setq-local font-lock-defaults '(h-font-lock-keywords))
  (setq-local imenu-generic-expression h-imenu-generic-expression)
  (local-set-key (kbd "C-c C-f") #'h-format-buffer)
  (local-set-key (kbd "C-c C-p v") #'h-proj-view)
  (local-set-key (kbd "C-c C-p a") #'h-proj-apply)
  (local-set-key (kbd "C-c C-p h") #'h-proj-next-hole))

;;;###autoload
(add-to-list 'auto-mode-alist '("\\.hln\\'" . h-mode))

(with-eval-after-load 'compile
  (add-to-list 'compilation-error-regexp-alist 'hlc)
  (add-to-list 'compilation-error-regexp-alist-alist
               '(hlc "^\\([^:\n]+\\.hln\\):\\([0-9]+\\):\\(?:\\([0-9]+\\):\\)? \\(error\\|warning\\):"
                     1 2 3 (4 . nil))))

(with-eval-after-load 'eglot
  (add-to-list 'eglot-server-programs `(h-mode . ,h-lsp-command)))

(provide 'h-mode)
;;; h-mode.el ends here
