"use client"

import * as React from "react"
import { useEditor, useEditorState, EditorContent } from '@tiptap/react'
import { getStyleProperty } from '@tiptap/core'
import { BubbleMenu } from '@tiptap/react/menus'
import StarterKit from '@tiptap/starter-kit'
import { CustomImage } from './CustomImage'
import LinkExtension from '@tiptap/extension-link'
import { TextStyle } from '@tiptap/extension-text-style'
import { Color } from '@tiptap/extension-color'
import { Highlight } from '@tiptap/extension-highlight'
import TextAlign from '@tiptap/extension-text-align'
import { Table } from '@tiptap/extension-table'
import { TableRow } from '@tiptap/extension-table-row'
import { TableCell } from '@tiptap/extension-table-cell'
import { TableHeader } from '@tiptap/extension-table-header'
import { Button } from '@/components/ui/button'
import { Bold, Italic, Heading1, Heading2, Heading3, Heading4, Heading5, Heading6, Pilcrow, ImageIcon, List, ListOrdered, Quote, Undo, Redo, Link as LinkIcon, Unlink, Highlighter, RotateCcw, AlignLeft, AlignCenter, AlignRight, AlignJustify, Check, ArrowUp } from 'lucide-react'
import { MediaLibraryModal } from './MediaLibraryModal'
import { InlineHeading } from './InlineHeading'
import {
  hasSemanticRichFormatting,
  isLightBackgroundColor,
  isUnreadableDarkColor,
  rgbToHex,
  sanitizeDarkTextColorsForDisplay,
  sanitizePastedHtml,
} from '@/lib/editor-color'

interface RichTextEditorProps {
  content: string
  onChange: (content: string) => void
  onImageClick?: () => void
}

const SafeColor = Color.extend({
  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          color: {
            default: null,
            parseHTML: (element) => {
              const value = getStyleProperty(element, 'color') ?? element.style.color
              if (!value) return null
              const cleaned = value.replace(/['"]+/g, '').trim()
              if (!cleaned) return null

              const markAncestor = element.closest('mark')
              const bgColor = markAncestor
                ? getStyleProperty(markAncestor, 'background-color') ||
                  markAncestor.style.backgroundColor ||
                  markAncestor.getAttribute('data-color')
                : getStyleProperty(element, 'background-color') || element.style.backgroundColor

              if (isUnreadableDarkColor(cleaned) && !isLightBackgroundColor(bgColor)) {
                return null
              }

              return cleaned
            },
            renderHTML: (attributes) => {
              if (!attributes.color) {
                return {}
              }
              return {
                style: `color: ${attributes.color}`,
              }
            },
          },
        },
      },
    ]
  },
})

const MenuBar = ({ editor }: { editor: any, onImageClick?: () => void }) => {
  const editorState = useEditorState({
    editor,
    selector: (ctx) => {
      const e = ctx.editor
      if (!e) {
        return {
          textColor: '#ffffff',
          canUndo: false,
          canRedo: false,
          isBold: false,
          isItalic: false,
          isLink: false,
          isHighlight: false,
          isBulletList: false,
          isOrderedList: false,
          isBlockquote: false,
          isParagraph: false,
          alignLeft: false,
          alignCenter: false,
          alignRight: false,
          alignJustify: false,
          headingLevel: 0,
        }
      }
      const headingLevel = [1, 2, 3, 4, 5, 6].find(
        (lvl) => e.isActive('inlineHeading', { level: lvl }) || e.isActive('heading', { level: lvl })
      ) || 0
      return {
        textColor: rgbToHex(e.getAttributes('textStyle').color),
        canUndo: e.can().undo(),
        canRedo: e.can().redo(),
        isBold: e.isActive('bold'),
        isItalic: e.isActive('italic'),
        isLink: e.isActive('link'),
        isHighlight: e.isActive('highlight'),
        isBulletList: e.isActive('bulletList'),
        isOrderedList: e.isActive('orderedList'),
        isBlockquote: e.isActive('blockquote'),
        isParagraph: e.isActive('paragraph') && !e.isActive('inlineHeading') && !e.isActive('heading'),
        alignLeft: e.isActive({ textAlign: 'left' }) || e.isActive('customImage', { textAlign: 'left' }),
        alignCenter: e.isActive({ textAlign: 'center' }) || e.isActive('customImage', { textAlign: 'center' }),
        alignRight: e.isActive({ textAlign: 'right' }) || e.isActive('customImage', { textAlign: 'right' }),
        alignJustify: e.isActive({ textAlign: 'justify' }),
        headingLevel,
      }
    },
  })

  const setLink = React.useCallback(() => {
    if (!editor) return
    const previousUrl = editor.getAttributes('link').href
    const url = window.prompt('URL', previousUrl)
    if (url === null) {
      return
    }
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  }, [editor])

  if (!editor) {
    return null
  }

  return (
    <div className="flex flex-wrap gap-1 p-2 border-b border-border/50 bg-muted/95 backdrop-blur z-40 sticky top-[64px] rounded-t-xl items-center shadow-sm">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleBold().run()}
        className={editorState.isBold ? 'bg-muted text-primary shadow-sm' : 'hover:bg-muted/80'}
      >
        <Bold className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleItalic().run()}
        className={editorState.isItalic ? 'bg-muted text-primary shadow-sm' : 'hover:bg-muted/80'}
      >
        <Italic className="h-4 w-4" />
      </Button>

      <div className="w-px h-6 bg-border mx-1" />

      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => {
          if (editor.isActive('customImage')) {
            editor.chain().focus().updateAttributes('customImage', { textAlign: 'left', float: 'none' }).run()
          } else {
            editor.chain().focus().setTextAlign('left').run()
          }
        }}
        className={editorState.alignLeft ? 'bg-muted text-primary shadow-sm' : 'hover:bg-muted/80'}
        title="Align Left"
      >
        <AlignLeft className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => {
          if (editor.isActive('customImage')) {
            editor.chain().focus().updateAttributes('customImage', { textAlign: 'center', float: 'none' }).run()
          } else {
            editor.chain().focus().setTextAlign('center').run()
          }
        }}
        className={editorState.alignCenter ? 'bg-muted text-primary shadow-sm' : 'hover:bg-muted/80'}
        title="Align Center"
      >
        <AlignCenter className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => {
          if (editor.isActive('customImage')) {
            editor.chain().focus().updateAttributes('customImage', { textAlign: 'right', float: 'none' }).run()
          } else {
            editor.chain().focus().setTextAlign('right').run()
          }
        }}
        className={editorState.alignRight ? 'bg-muted text-primary shadow-sm' : 'hover:bg-muted/80'}
        title="Align Right"
      >
        <AlignRight className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => {
          if (editor.isActive('customImage')) {
            editor.chain().focus().updateAttributes('customImage', { textAlign: 'center', float: 'none' }).run()
          } else {
            editor.chain().focus().setTextAlign('justify').run()
          }
        }}
        className={editorState.alignJustify ? 'bg-muted text-primary shadow-sm' : 'hover:bg-muted/80'}
        title="Justify Text"
      >
        <AlignJustify className="h-4 w-4" />
      </Button>
      
      <div className="w-px h-6 bg-border mx-1" />

      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={setLink}
        className={editorState.isLink ? 'bg-muted text-primary shadow-sm' : 'hover:bg-muted/80'}
        title="Add Link"
      >
        <LinkIcon className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().unsetLink().run()}
        disabled={!editorState.isLink}
        className="hover:bg-muted/80"
        title="Remove Link"
      >
        <Unlink className="h-4 w-4" />
      </Button>

      <div className="w-px h-6 bg-border mx-1" />

      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().setParagraph().unsetInlineHeading().run()}
        className={editorState.isParagraph ? 'bg-muted text-primary shadow-sm' : 'hover:bg-muted/80'}
        title="Paragraph"
      >
        <Pilcrow className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleInlineHeading(1).run()}
        className={editorState.headingLevel === 1 ? 'bg-muted text-primary shadow-sm' : 'hover:bg-muted/80'}
      >
        <Heading1 className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleInlineHeading(2).run()}
        className={editorState.headingLevel === 2 ? 'bg-muted text-primary shadow-sm' : 'hover:bg-muted/80'}
      >
        <Heading2 className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleInlineHeading(3).run()}
        className={editorState.headingLevel === 3 ? 'bg-muted text-primary shadow-sm' : 'hover:bg-muted/80'}
      >
        <Heading3 className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleInlineHeading(4).run()}
        className={editorState.headingLevel === 4 ? 'bg-muted text-primary shadow-sm' : 'hover:bg-muted/80'}
      >
        <Heading4 className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleInlineHeading(5).run()}
        className={editorState.headingLevel === 5 ? 'bg-muted text-primary shadow-sm' : 'hover:bg-muted/80'}
      >
        <Heading5 className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleInlineHeading(6).run()}
        className={editorState.headingLevel === 6 ? 'bg-muted text-primary shadow-sm' : 'hover:bg-muted/80'}
      >
        <Heading6 className="h-4 w-4" />
      </Button>

      <div className="w-px h-6 bg-border mx-1" />

      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        className={editorState.isBulletList ? 'bg-muted text-primary shadow-sm' : 'hover:bg-muted/80'}
      >
        <List className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        className={editorState.isOrderedList ? 'bg-muted text-primary shadow-sm' : 'hover:bg-muted/80'}
      >
        <ListOrdered className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        className={editorState.isBlockquote ? 'bg-muted text-primary shadow-sm' : 'hover:bg-muted/80'}
      >
        <Quote className="h-4 w-4" />
      </Button>

      <div className="w-px h-6 bg-border mx-1" />

      <div className="flex items-center gap-1 relative">
        <input
          type="color"
          onInput={(event) => {
            const nextColor = (event.target as HTMLInputElement).value
            if (nextColor.toLowerCase() === '#ffffff') {
              editor.chain().unsetColor().run()
            } else {
              editor.chain().setColor(nextColor).run()
            }
          }}
          value={editorState.textColor}
          className="w-6 h-6 p-0 border border-border/80 rounded cursor-pointer shrink-0 bg-transparent"
          title="Text Color (Default: White)"
          aria-label="Text Color (Default: White)"
        />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().unsetColor().run()}
          className="hover:bg-muted/80 px-1.5"
          title="Reset Text Color to Default White"
          aria-label="Reset text color to default white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleHighlight({ color: '#ffcc00' }).run()}
          className={editorState.isHighlight ? 'bg-muted text-primary shadow-sm' : 'hover:bg-muted/80'}
          title="Highlight Text"
        >
          <Highlighter className="h-4 w-4" />
        </Button>
      </div>

      <div className="w-px h-6 bg-border mx-1" />

      <MediaLibraryModal 
        onInsert={(url) => (editor.chain().focus() as any).setImage({ src: url }).run()}
        trigger={
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="hover:bg-muted/80 hover:text-primary transition-colors"
            title="Insert Image"
          >
            <ImageIcon className="h-4 w-4" />
          </Button>
        }
      />

      <div className="flex-1" />

      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().undo().run()}
        disabled={!editorState.canUndo}
        className="hover:bg-muted/80"
      >
        <Undo className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().redo().run()}
        disabled={!editorState.canRedo}
        className="hover:bg-muted/80"
      >
        <Redo className="h-4 w-4" />
      </Button>
    </div>
  )
}

const BubbleColorControls = ({ editor }: { editor: any }) => {
  const currentColor = useEditorState({
    editor,
    selector: (ctx) => rgbToHex(ctx.editor?.getAttributes('textStyle').color),
  })

  return (
    <div className="flex items-center gap-1 relative mx-1">
      <input
        type="color"
        onInput={(event) => {
          const nextColor = (event.target as HTMLInputElement).value
          if (nextColor.toLowerCase() === '#ffffff') {
            editor.chain().unsetColor().run()
          } else {
            editor.chain().setColor(nextColor).run()
          }
        }}
        value={currentColor}
        className="w-6 h-6 p-0 border border-border/80 rounded cursor-pointer shrink-0 bg-transparent"
        title="Text Color (Default: White)"
        aria-label="Text Color (Default: White)"
      />
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().unsetColor().run()}
        className="hover:bg-muted/80 px-1.5"
        title="Reset Text Color to Default White"
        aria-label="Reset text color to default white"
      >
        <RotateCcw className="h-3.5 w-3.5" />
      </Button>
    </div>
  )
}

export default function RichTextEditor({ content, onChange, onImageClick }: RichTextEditorProps) {
  const [selectedImage, setSelectedImage] = React.useState<string | null>(null)
  const [imageAlt, setImageAlt] = React.useState('')
  const [imageCaption, setImageCaption] = React.useState('')
  const [imageWidth, setImageWidth] = React.useState('100%')
  const [imageHeight, setImageHeight] = React.useState('auto')
  const [imageFloat, setImageFloat] = React.useState('none')
  const selectedImageRef = React.useRef<string | null>(null)
  selectedImageRef.current = selectedImage
  const unwrapNextPasteRef = React.useRef(false)
  const onChangeRef = React.useRef(onChange)
  onChangeRef.current = onChange
  const initialContent = React.useMemo(() => sanitizeDarkTextColorsForDisplay(content), []) // eslint-disable-line react-hooks/exhaustive-deps

  React.useEffect(() => {
    const handleImageSelect = (e: any) => {
      setSelectedImage(e.detail.src)
      setImageAlt(e.detail.alt)
      setImageCaption(e.detail.caption)
      setImageWidth(e.detail.width || '100%')
      setImageHeight(e.detail.height || 'auto')
      setImageFloat(e.detail.float || 'none')
    }
    const handleImageDeselect = () => {
      // Small delay to prevent race conditions when clicking from one image directly to another
      setTimeout(() => {
        setSelectedImage((current) => {
          // Only clear if the active element isn't still an image
          return current ? null : null;
        })
      }, 50)
    }
    
    document.addEventListener('tiptap:imageSelected', handleImageSelect)
    document.addEventListener('tiptap:imageDeselected', handleImageDeselect)

    return () => {
      document.removeEventListener('tiptap:imageSelected', handleImageSelect)
      document.removeEventListener('tiptap:imageDeselected', handleImageDeselect)
    }
  }, [])

  const extensions = React.useMemo(
    () => [
      StarterKit.configure({
        link: false, // disabled — we register LinkExtension below with custom options
      }),
      InlineHeading,
      CustomImage,
      TextStyle,
      SafeColor,
      TextAlign.configure({
        types: ['heading', 'paragraph', 'inlineHeading', 'customImage'],
        alignments: ['left', 'center', 'right', 'justify'],
      }),
      Highlight.configure({ multicolor: true }),
      Table.configure({
        resizable: true,
        HTMLAttributes: {
          class: 'border-collapse table-auto w-full border border-border',
        },
      }),
      TableRow.configure({
        HTMLAttributes: {
          class: 'border-b border-border',
        },
      }),
      TableHeader.configure({
        HTMLAttributes: {
          class: 'border border-border p-2 font-bold bg-muted/50 text-left',
        },
      }),
      TableCell.configure({
        HTMLAttributes: {
          class: 'border border-border p-2',
        },
      }),
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-blue-500 cursor-pointer hover:text-blue-600 transition-colors',
        },
      }),
    ],
    []
  )

  const editorProps = React.useMemo(
    () => ({
      attributes: {
        class: 'tiptap-editor-content prose prose-sm sm:prose lg:prose-lg xl:prose-xl dark:prose-invert text-white prose-headings:text-white prose-p:text-white prose-strong:text-white prose-li:text-white prose-blockquote:text-white prose-code:text-white prose-em:text-white prose-th:text-white prose-td:text-white prose-figcaption:text-white focus:outline-none min-h-[500px] p-4 sm:p-6 bg-background w-full max-w-none prose-p:leading-normal prose-p:my-1 prose-headings:font-bold prose-headings:my-1 prose-img:rounded-xl prose-a:text-blue-500 prose-a:no-underline hover:prose-a:text-blue-600 prose-li:my-0 prose-ul:my-1 prose-ol:my-1',
      },
      transformPastedHTML: (html: string) => {
        const unwrapSingleBlock = unwrapNextPasteRef.current;
        unwrapNextPasteRef.current = false;
        return sanitizePastedHtml(html, { unwrapSingleBlock });
      },
      handlePaste: (view: any, event: ClipboardEvent) => {
        // Allow default behavior for images/files
        if (event.clipboardData?.files?.length) {
          unwrapNextPasteRef.current = false;
          return false;
        }

        const html = event.clipboardData?.getData('text/html') || '';
        const text = event.clipboardData?.getData('text/plain') || '';

        if (text) {
          // Normalize line endings
          const normalized = text.replace(/\r\n/g, '\n');
          const isSingleLine = !normalized.includes('\n');

          // For single-line plain text without rich semantic tags (links, bold, images, etc.),
          // insert inline as plain text to prevent block tags from splitting the current paragraph,
          // while clearing any unreadable dark textStyle mark on the cursor.
          if (isSingleLine && (!html || (!hasSemanticRichFormatting(html) && !html.includes('data-pm-slice')))) {
            event.preventDefault();
            let tr = view.state.tr;
            const activeMarks = tr.storedMarks ?? view.state.selection.$from.marks();
            const cleanedMarks = activeMarks.filter(
              (mark: any) => !(mark.type.name === 'textStyle' && isUnreadableDarkColor(mark.attrs?.color))
            );
            if (cleanedMarks.length !== activeMarks.length) {
              tr = tr.setStoredMarks(cleanedMarks);
            }
            view.dispatch(tr.insertText(normalized));
            return true;
          }

          unwrapNextPasteRef.current = isSingleLine && !html.includes('data-pm-slice');
        } else {
          unwrapNextPasteRef.current = false;
        }

        return false;
      },
    }),
    []
  )

  const editor = useEditor({
    extensions,
    content: initialContent,
    immediatelyRender: false,
    editorProps,
    onUpdate: ({ editor }) => {
      onChangeRef.current(editor.getHTML())
    },
  })

  const shouldShowBubbleMenu = React.useCallback(({ editor: ed, state }: any) => {
    return ed.isFocused || selectedImageRef.current !== null || !state.selection.empty
  }, [])

  React.useEffect(() => {
    if (editor) {
      // @ts-ignore
      window.insertImageIntoEditor = (url: string) => {
        (editor.chain().focus() as any).setImage({ src: url }).run()
      }
    }
  }, [editor])

  return (
    <div className="border border-border/60 rounded-xl bg-background shadow-sm hover:border-primary/30 transition-colors duration-300 relative w-full h-full flex flex-col">
      <MenuBar editor={editor} onImageClick={onImageClick} />



      {editor && (
        <BubbleMenu
          editor={editor}
          shouldShow={shouldShowBubbleMenu}
          className="flex flex-wrap max-w-[calc(100vw-2rem)] sm:max-w-2xl bg-popover text-popover-foreground shadow-lg border rounded-xl overflow-hidden p-1 gap-1 items-center z-50"
        >
          {selectedImage !== null && (
              <div className="flex flex-col gap-2 pr-2 border-r border-border mr-1 bg-muted/40 rounded-lg p-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground shrink-0 px-1">🖼 META</span>
                  <input
                    type="text"
                    className="h-7 w-24 md:w-28 rounded-md border border-input bg-background px-2 py-1 text-xs shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    value={imageAlt}
                    onChange={(e) => setImageAlt(e.target.value)}
                    onKeyDown={(e) => {
                      e.stopPropagation()
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        editor.chain().focus().updateAttributes('customImage', { alt: imageAlt, caption: imageCaption, width: imageWidth, height: imageHeight, float: imageFloat }).run()
                      }
                    }}
                    placeholder="Alt Text..."
                    title="Alt Text (SEO)"
                  />
                  <input
                    type="text"
                    className="h-7 w-24 md:w-28 rounded-md border border-input bg-background px-2 py-1 text-xs shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    value={imageCaption}
                    onChange={(e) => setImageCaption(e.target.value)}
                    onKeyDown={(e) => {
                      e.stopPropagation()
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        editor.chain().focus().updateAttributes('customImage', { alt: imageAlt, caption: imageCaption, width: imageWidth, height: imageHeight, float: imageFloat }).run()
                      }
                    }}
                    placeholder="Caption..."
                    title="Image Caption"
                  />
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground shrink-0 px-1">📏 SIZE</span>
                  <input
                    type="text"
                    className="h-7 w-16 md:w-20 rounded-md border border-input bg-background px-2 py-1 text-xs shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    value={imageWidth}
                    onChange={(e) => setImageWidth(e.target.value)}
                    onKeyDown={(e) => {
                      e.stopPropagation()
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        editor.chain().focus().updateAttributes('customImage', { alt: imageAlt, caption: imageCaption, width: imageWidth, height: imageHeight, float: imageFloat }).run()
                      }
                    }}
                    placeholder="Width"
                    title="Width (e.g. 100%, 300px)"
                  />
                  <input
                    type="text"
                    className="h-7 w-16 md:w-20 rounded-md border border-input bg-background px-2 py-1 text-xs shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    value={imageHeight}
                    onChange={(e) => setImageHeight(e.target.value)}
                    onKeyDown={(e) => {
                      e.stopPropagation()
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        editor.chain().focus().updateAttributes('customImage', { alt: imageAlt, caption: imageCaption, width: imageWidth, height: imageHeight, float: imageFloat }).run()
                      }
                    }}
                    placeholder="Height"
                    title="Height (e.g. auto, 300px)"
                  />
                  <div className="w-px h-5 bg-border mx-1" />
                  <Button
                    type="button" variant="ghost" size="sm" className={`h-7 px-2 text-xs ${imageFloat === 'left' ? 'bg-primary/20 text-primary' : ''}`}
                    onClick={() => { setImageFloat('left'); editor.chain().focus().updateAttributes('customImage', { float: 'left' }).run() }}
                    title="Wrap Text Right (Float Left)"
                  >
                    Left
                  </Button>
                  <Button
                    type="button" variant="ghost" size="sm" className={`h-7 px-2 text-xs ${imageFloat === 'none' ? 'bg-primary/20 text-primary' : ''}`}
                    onClick={() => { setImageFloat('none'); editor.chain().focus().updateAttributes('customImage', { float: 'none' }).run() }}
                    title="Inline (No Float)"
                  >
                    Center
                  </Button>
                  <Button
                    type="button" variant="ghost" size="sm" className={`h-7 px-2 text-xs ${imageFloat === 'right' ? 'bg-primary/20 text-primary' : ''}`}
                    onClick={() => { setImageFloat('right'); editor.chain().focus().updateAttributes('customImage', { float: 'right' }).run() }}
                    title="Wrap Text Left (Float Right)"
                  >
                    Right
                  </Button>
                  <div className="flex-1" />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-7 w-7 p-0 ml-1"
                    onClick={() => {
                      editor.chain().focus().updateAttributes('customImage', { alt: imageAlt, caption: imageCaption, width: imageWidth, height: imageHeight, float: imageFloat }).run()
                    }}
                    title="Apply Changes"
                  >
                    <Check className="h-4 w-4 text-green-600" />
                  </Button>
                </div>
              </div>
          )}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={editor.isActive('bold') ? 'bg-muted text-primary' : 'hover:bg-muted/80'}
            title="Bold"
          >
            <Bold className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={editor.isActive('italic') ? 'bg-muted text-primary' : 'hover:bg-muted/80'}
            title="Italic"
          >
            <Italic className="h-4 w-4" />
          </Button>

          <div className="w-px h-6 bg-border mx-1" />

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().setTextAlign('left').run()}
            className={editor.isActive({ textAlign: 'left' }) ? 'bg-muted text-primary' : 'hover:bg-muted/80'}
            title="Align Left"
          >
            <AlignLeft className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().setTextAlign('center').run()}
            className={editor.isActive({ textAlign: 'center' }) ? 'bg-muted text-primary' : 'hover:bg-muted/80'}
            title="Align Center"
          >
            <AlignCenter className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().setTextAlign('right').run()}
            className={editor.isActive({ textAlign: 'right' }) ? 'bg-muted text-primary' : 'hover:bg-muted/80'}
            title="Align Right"
          >
            <AlignRight className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().setTextAlign('justify').run()}
            className={editor.isActive({ textAlign: 'justify' }) ? 'bg-muted text-primary' : 'hover:bg-muted/80'}
            title="Justify Text"
          >
            <AlignJustify className="h-4 w-4" />
          </Button>

          <div className="w-px h-6 bg-border mx-1" />

          <BubbleColorControls editor={editor} />

          <div className="w-px h-6 bg-border mx-1" />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              const previousUrl = editor.getAttributes('link').href
              const url = window.prompt('URL', previousUrl)
              if (url === null) return
              if (url === '') {
                editor.chain().focus().extendMarkRange('link').unsetLink().run()
                return
              }
              editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
            }}
            className={editor.isActive('link') ? 'bg-muted text-primary' : 'hover:bg-muted/80'}
            title="Link"
          >
            <LinkIcon className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().unsetLink().run()}
            disabled={!editor.isActive('link')}
            className="hover:bg-muted/80"
            title="Remove Link"
          >
            <Unlink className="h-4 w-4" />
          </Button>
          <div className="w-px h-6 bg-border mx-1" />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().setParagraph().unsetInlineHeading().run()}
            className={editor.isActive('paragraph') && !editor.isActive('inlineHeading') && !editor.isActive('heading') ? 'bg-muted text-primary' : 'hover:bg-muted/80'}
            title="Paragraph"
          >
            <Pilcrow className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().toggleInlineHeading(1).run()}
            className={editor.isActive('inlineHeading', { level: 1 }) || editor.isActive('heading', { level: 1 }) ? 'bg-muted text-primary' : 'hover:bg-muted/80'}
          >
            <Heading1 className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().toggleInlineHeading(2).run()}
            className={editor.isActive('inlineHeading', { level: 2 }) || editor.isActive('heading', { level: 2 }) ? 'bg-muted text-primary' : 'hover:bg-muted/80'}
          >
            <Heading2 className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().toggleInlineHeading(3).run()}
            className={editor.isActive('inlineHeading', { level: 3 }) || editor.isActive('heading', { level: 3 }) ? 'bg-muted text-primary' : 'hover:bg-muted/80'}
          >
            <Heading3 className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().toggleInlineHeading(4).run()}
            className={editor.isActive('inlineHeading', { level: 4 }) || editor.isActive('heading', { level: 4 }) ? 'bg-muted text-primary' : 'hover:bg-muted/80'}
          >
            <Heading4 className="h-4 w-4" />
          </Button>
          <div className="w-px h-6 bg-border mx-1" />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={editor.isActive('bulletList') ? 'bg-muted text-primary' : 'hover:bg-muted/80'}
          >
            <List className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            className={editor.isActive('orderedList') ? 'bg-muted text-primary' : 'hover:bg-muted/80'}
          >
            <ListOrdered className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            className={editor.isActive('blockquote') ? 'bg-muted text-primary' : 'hover:bg-muted/80'}
          >
            <Quote className="h-4 w-4" />
          </Button>
          <div className="w-px h-6 bg-border mx-1" />
          <MediaLibraryModal 
            onInsert={(url) => (editor.chain().focus() as any).setImage({ src: url }).run()}
            trigger={
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="hover:bg-muted/80 hover:text-primary transition-colors"
                title="Insert Image"
              >
                <ImageIcon className="h-4 w-4" />
              </Button>
            }
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().toggleHighlight({ color: '#ffcc00' }).run()}
            className={editor.isActive('highlight') ? 'bg-muted text-primary' : 'hover:bg-muted/80'}
            title="Highlight Text"
          >
            <Highlighter className="h-4 w-4" />
          </Button>
        </BubbleMenu>
      )}
      <EditorContent editor={editor} className="flex-1 w-full" />
      <Button
        type="button"
        variant="default"
        size="icon"
        className="fixed bottom-6 right-6 h-12 w-12 rounded-full shadow-2xl z-50 transition-transform hover:scale-110 hover:-translate-y-1 bg-primary text-primary-foreground"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        title="Scroll to Top"
      >
        <ArrowUp className="h-6 w-6" />
      </Button>
    </div>
  )
}
