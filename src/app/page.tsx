'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { generateRecipesAction } from './actions';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChefHat, Refrigerator, Sparkles, Loader2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from "@/hooks/use-toast"

const formSchema = z.object({
  ingredients: z.string().min(3, {
    message: 'Please enter at least one ingredient.',
  }),
});

export default function Home() {
  const [recipe, setRecipe] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      ingredients: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setRecipe(null);
    
    try {
      const result = await generateRecipesAction(values.ingredients);
      if (result.success) {
        setRecipe(result.data.recipes);
      } else {
        toast({
          variant: "destructive",
          title: "An error occurred",
          description: result.error,
        })
      }
    } catch (e) {
      toast({
        variant: "destructive",
        title: "An unexpected error occurred",
        description: "Please try again.",
      })
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen w-full flex-col items-center p-4 sm:p-8 md:p-12 lg:p-24 bg-background font-body">
      <div className="w-full max-w-2xl space-y-8">
        <header className="text-center space-y-2">
          <ChefHat className="mx-auto h-12 w-12 text-primary" />
          <h1 className="text-4xl font-headline font-bold text-foreground">
            Fridge Recipe
          </h1>
          <p className="text-muted-foreground">
            Turn your leftover ingredients into delicious meals!
          </p>
        </header>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline">What's in your fridge?</CardTitle>
            <CardDescription>
              Enter the ingredients you have, separated by commas.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="ingredients"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="sr-only">Ingredients</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="e.g., chicken breast, broccoli, garlic, olive oil"
                          className="resize-none bg-white/80"
                          rows={4}
                          {...field}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <Sparkles className="mr-2 h-4 w-4" />
                  )}
                  Generate Recipes
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <div className="w-full">
          {isLoading && <LoadingState />}
          {recipe && <RecipeDisplay recipe={recipe} />}
          {!isLoading && !recipe && <InitialState />}
        </div>
      </div>
    </main>
  );
}

const LoadingState = () => (
  <Card className="shadow-lg">
    <CardHeader>
      <Skeleton className="h-6 w-1/2" />
      <Skeleton className="h-4 w-1/3 mt-2" />
    </CardHeader>
    <CardContent className="space-y-4">
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-3/4" />
    </CardContent>
  </Card>
);

const RecipeDisplay = ({ recipe }: { recipe: string }) => (
  <Card className="shadow-lg">
    <CardHeader>
      <CardTitle className="font-headline">Your Culinary Creations</CardTitle>
      <CardDescription>
        Here are some ideas based on your ingredients.
      </CardDescription>
    </CardHeader>
    <CardContent>
      <div className="space-y-4 whitespace-pre-wrap text-sm text-card-foreground">
        {recipe}
      </div>
    </CardContent>
  </Card>
);

const InitialState = () => (
  <div className="text-center p-8 border-2 border-dashed rounded-lg border-muted">
    <Refrigerator className="mx-auto h-12 w-12 text-muted-foreground" />
    <h3 className="mt-4 text-lg font-medium text-foreground">
      Ready to cook?
    </h3>
    <p className="mt-1 text-sm text-muted-foreground">
      Your delicious recipes will appear here.
    </p>
  </div>
);
