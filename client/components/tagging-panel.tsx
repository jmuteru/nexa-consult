"use client"

import type React from "react"

import { useState } from "react"
import { Plus, X, TagIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useAppStore } from "@/lib/store"
import type { Tag } from "@/lib/types"

const TAG_COLORS = [
  "bg-red-500",
  "bg-blue-500",
  "bg-green-500",
  "bg-yellow-500",
  "bg-purple-500",
  "bg-pink-500",
  "bg-indigo-500",
  "bg-orange-500",
]

export function TaggingPanel() {
  const [newTagText, setNewTagText] = useState("")
  const [selectedColor, setSelectedColor] = useState(TAG_COLORS[0])
  const { tags, addTag, removeTag, selectedSegment, currentTime } = useAppStore()

  const handleAddTag = () => {
    if (!newTagText.trim() || !selectedSegment) return

    const newTag: Tag = {
      id: Math.random().toString(36).substr(2, 9),
      text: newTagText.trim(),
      color: selectedColor,
      startTime: selectedSegment.startTime,
      endTime: selectedSegment.endTime,
      segmentId: selectedSegment.id,
    }

    addTag(newTag)
    setNewTagText("")
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleAddTag()
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <TagIcon className="h-5 w-5" />
          Tags
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Add New Tag */}
        <div className="space-y-3">
          <div>
            <Input
              placeholder="Add a tag..."
              value={newTagText}
              onChange={(e) => setNewTagText(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={!selectedSegment}
            />
            {!selectedSegment && (
              <p className="text-xs text-muted-foreground mt-1">Select a transcript segment to add tags</p>
            )}
          </div>

          {/* Color Picker */}
          <div className="flex gap-2 flex-wrap">
            {TAG_COLORS.map((color) => (
              <button
                key={color}
                className={`w-6 h-6 rounded-full ${color} ${
                  selectedColor === color ? "ring-2 ring-offset-2 ring-primary" : ""
                }`}
                onClick={() => setSelectedColor(color)}
              />
            ))}
          </div>

          <Button onClick={handleAddTag} disabled={!newTagText.trim() || !selectedSegment} className="w-full">
            <Plus className="h-4 w-4 mr-2" />
            Add Tag
          </Button>
        </div>

        {/* Existing Tags */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium">Current Tags ({tags.length})</h4>
          {tags.length === 0 ? (
            <p className="text-sm text-muted-foreground">No tags added yet</p>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {tags.map((tag) => (
                <div key={tag.id} className="flex items-center justify-between p-2 border rounded-lg">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <div className={`w-3 h-3 rounded-full ${tag.color}`}></div>
                    <span className="text-sm truncate">{tag.text}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      {Math.floor(tag.startTime / 60)}:
                      {Math.floor(tag.startTime % 60)
                        .toString()
                        .padStart(2, "0")}
                    </span>
                    <Button variant="ghost" size="sm" onClick={() => removeTag(tag.id)}>
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
